import mongoose from 'mongoose';
import { Bid, ComplianceReport, Document, Tender, User } from '../backend/src/models/index.js';
import { initWorkers, addOcrJob } from '../backend/src/jobs/index.js';

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/complygem');
  console.log('Connected to MongoDB');

  await initWorkers();

  const allBids = await Bid.find({}).populate('tender bidder documents complianceReport');
  console.log('Total bids:', allBids.length);

  for (const b of allBids) {
    if (!b.complianceReport) {
      console.log('Processing bid:', b._id.toString(), b.bidder_id, 'Tender:', b.tender_id);
      await addOcrJob(b._id, {
        bidId: b._id,
        bidder_id: b.bidder_id,
        tender_id: b.tender_id,
      });
    }
  }

  console.log('Waiting 15 seconds for queue workers to finish evaluation...');
  await new Promise(r => setTimeout(r, 15000));

  const afterBids = await Bid.find({}).populate('complianceReport bidder tender');
  console.log('\n=== REPROCESSED BIDS AUDIT ===');
  for (const b of afterBids) {
    console.log('--------------------------------------------------');
    console.log('Bid ID:', b._id.toString());
    console.log('Company:', b.bidder?.company_name || b.bidder?.name || b.bidder_id);
    console.log('Tender:', b.tender?.title || b.tender_id);
    console.log('Status:', b.status);
    console.log('Has Report:', !!b.complianceReport);
    if (b.complianceReport) {
      console.log('Overall Score:', b.complianceReport.overallScore);
      console.log('Risk Level:', b.complianceReport.riskLevel);
      console.log('Recommendation:', b.complianceReport.aiRecommendation);
      console.log('Summary:', b.complianceReport.aiSummary);
    }
  }

  await mongoose.disconnect();
}

main().catch(console.error);
