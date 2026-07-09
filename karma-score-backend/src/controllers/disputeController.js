const asyncHandler = require('../utils/asyncHandler');
const disputeService = require('../services/disputeService');

const raiseDispute = asyncHandler(async (req, res) => {
    const disputeId = await disputeService.raiseDispute(req.user.id, req.body);
    res.status(201).json({ message: 'Dispute raised', disputeId });
});

const getAllDisputes = asyncHandler(async (req, res) => {
    const disputes = await disputeService.getAllDisputes(req.query.status);
    res.status(200).json({ disputes });
});

const getMyDisputes = asyncHandler(async (req, res) => {
    const disputes = await disputeService.getMyDisputes(req.user.id);
    res.status(200).json({ disputes });
});

const resolveDispute = asyncHandler(async (req, res) => {
    const { status } = req.body;
    await disputeService.resolveDispute(req.params.id, status);
    res.status(200).json({ message: `Dispute ${status}` });
});

module.exports = { raiseDispute, getAllDisputes, getMyDisputes, resolveDispute };
