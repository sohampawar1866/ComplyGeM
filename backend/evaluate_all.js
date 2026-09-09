import mongoose from 'mongoose';
import { Bid, ComplianceReport, Document, Tender, User } from './src/models/index.js';
import { initWorkers, addAiVerificationJob } from './src/jobs/index.js';

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/complygem');
  console.log('Connected to MongoDB');

  await initWorkers();

  const allBids = await Bid.find({}).populate('tender bidder documents');
  console.log('Total bids in database:', allBids.length);

  for (const b of allBids) {
    console.log(`\n>>> Evaluating Bid ${b._id.toString()} (${b.bidder_id}) for Tender ${b.tender_id}...`);
    await addAiVerificationJob(b._id, {
      bidId: b._id,
      bidder_id: b.bidder_id,
      tender_id: b.tender_id,
    });
    // Wait for worker to complete
    await new Promise(r => setTimeout(r, 6000));
  }

  console.log('\n================ FINAL RESULTS AUDIT ================');
  const finishedBids = await Bid.find({}).populate('complianceReport bidder tender');
  for (const b of finishedBids) {
    console.log('--------------------------------------------------');
    console.log('Bid ID:', b._id.toString());
    console.log('Company:', b.bidder?.company_name || b.bidder?.name || b.bidder_id);
    console.log('Tender:', b.tender?.title || b.tender_id);
    console.log('Status:', b.status);
    console.log('Score:', b.complianceReport?.overallScore ?? 'NONE');
    console.log('Risk Level:', b.complianceReport?.riskLevel ?? 'NONE');
    console.log('Decision:', b.complianceReport?.finalDecision ?? 'NONE');
    console.log('Recommendation:', b.complianceReport?.aiRecommendation ?? 'NONE');
    console.log('Report ID:', b.complianceReport?._id?.toString() ?? 'NONE');
  }

  await mongoose.disconnect();
}

main().catch(console.error);
