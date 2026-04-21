const { User, Squad } = require('../models');
const { Op } = require('sequelize');

// Get user's squads
const getMySquads = async (req, res) => {
  try {
    const squads = await Squad.findAll({
      where: {
        [Op.or]: [
          { creatorId: req.user.id },
          // Check if user is in members array
          {
            members: {
              [Op.contains]: [{ userId: req.user.id }]
            }
          }
        ],
        status: 'active'
      },
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'firstName', 'lastName', 'phoneNumber', 'profilePicture']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      squads
    });
  } catch (error) {
    console.error('Get my squads error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Create new squad
const createSquad = async (req, res) => {
  try {
    const { name, targetAmount, deadline, members } = req.body;
    
    if (!name || !targetAmount || !deadline) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (targetAmount <= 0) {
      return res.status(400).json({ message: 'Target amount must be positive' });
    }

    const squadMembers = (members || []).map(m => ({
      userId: m.userId,
      targetContribution: m.targetContribution || 0,
      paid: 0
    }));

    const squad = await Squad.create({
      name,
      creatorId: req.user.id,
      targetAmount,
      currentAmount: 0,
      deadline: new Date(deadline),
      members: squadMembers,
      transactions: [],
      status: 'active'
    });

    // Fetch the squad with creator details
    const squadWithCreator = await Squad.findByPk(squad.id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'firstName', 'lastName', 'phoneNumber', 'profilePicture']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Squad created successfully',
      squad: squadWithCreator
    });
  } catch (error) {
    console.error('Create squad error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Contribute to squad
const contribute = async (req, res) => {
  try {
    const { squadId, amount } = req.body;
    
    if (!squadId || !amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid request data' });
    }

    const squad = await Squad.findByPk(squadId);
    
    if (!squad) {
      return res.status(404).json({ message: 'Squad not found' });
    }

    if (squad.status !== 'active') {
      return res.status(400).json({ message: 'Squad is not active' });
    }

    const user = await User.findByPk(req.user.id);
    const userBalance = parseFloat(user.walletBalance || 0);
    
    if (userBalance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Update member's contribution
    const members = squad.members || [];
    const memberIndex = members.findIndex(m => m.userId === req.user.id);
    
    if (memberIndex !== -1) {
      members[memberIndex].paid = parseFloat(members[memberIndex].paid || 0) + amount;
    } else {
      // Add user as member if not already
      members.push({
        userId: req.user.id,
        targetContribution: 0,
        paid: amount
      });
    }

    // Update squad total
    const currentAmount = parseFloat(squad.currentAmount || 0);
    squad.currentAmount = currentAmount + amount;
    squad.members = members;

    // Add transaction
    const transactions = squad.transactions || [];
    transactions.push({
      userId: req.user.id,
      amount,
      createdAt: new Date().toISOString()
    });
    squad.transactions = transactions;

    // Check if goal completed
    if (squad.currentAmount >= parseFloat(squad.targetAmount)) {
      squad.status = 'completed';
    }

    await squad.save();

    // Deduct from wallet
    user.walletBalance = userBalance - amount;
    await user.save();

    // Fetch updated squad with creator
    const updatedSquad = await Squad.findByPk(squadId, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'firstName', 'lastName', 'phoneNumber', 'profilePicture']
        }
      ]
    });

    res.json({
      success: true,
      message: squad.status === 'completed' ? 'Squad goal completed! 🎉' : 'Contribution added successfully',
      squad: updatedSquad,
      newBalance: parseFloat(user.walletBalance)
    });
  } catch (error) {
    console.error('Contribute error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get squad details
const getSquadById = async (req, res) => {
  try {
    const squad = await Squad.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'firstName', 'lastName', 'phoneNumber', 'profilePicture']
        }
      ]
    });

    if (!squad) {
      return res.status(404).json({ message: 'Squad not found' });
    }

    res.json({
      success: true,
      squad
    });
  } catch (error) {
    console.error('Get squad error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMySquads,
  createSquad,
  contribute,
  getSquadById
};
