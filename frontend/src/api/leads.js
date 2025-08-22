const express = require('express');
const Lead = require('../models/Lead');
const auth = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);

// Helper function to build filter query
const buildFilterQuery = (filters, userId) => {
  const query = { created_by: userId };

  if (filters.email) {
    if (filters.email.operator === 'equals') {
      query.email = filters.email.value;
    } else if (filters.email.operator === 'contains') {
      query.email = { $regex: filters.email.value, $options: 'i' };
    }
  }

  if (filters.company) {
    if (filters.company.operator === 'equals') {
      query.company = filters.company.value;
    } else if (filters.company.operator === 'contains') {
      query.company = { $regex: filters.company.value, $options: 'i' };
    }
  }

  if (filters.city) {
    if (filters.city.operator === 'equals') {
      query.city = filters.city.value;
    } else if (filters.city.operator === 'contains') {
      query.city = { $regex: filters.city.value, $options: 'i' };
    }
  }

  if (filters.status) {
    if (filters.status.operator === 'equals') {
      query.status = filters.status.value;
    } else if (filters.status.operator === 'in') {
      query.status = { $in: filters.status.value };
    }
  }

  if (filters.source) {
    if (filters.source.operator === 'equals') {
      query.source = filters.source.value;
    } else if (filters.source.operator === 'in') {
      query.source = { $in: filters.source.value };
    }
  }

  if (filters.score) {
    if (filters.score.operator === 'equals') {
      query.score = filters.score.value;
    } else if (filters.score.operator === 'gt') {
      query.score = { $gt: filters.score.value };
    } else if (filters.score.operator === 'lt') {
      query.score = { $lt: filters.score.value };
    } else if (filters.score.operator === 'between') {
      query.score = { $gte: filters.score.value[0], $lte: filters.score.value[1] };
    }
  }

  if (filters.lead_value) {
    if (filters.lead_value.operator === 'equals') {
      query.lead_value = filters.lead_value.value;
    } else if (filters.lead_value.operator === 'gt') {
      query.lead_value = { $gt: filters.lead_value.value };
    } else if (filters.lead_value.operator === 'lt') {
      query.lead_value = { $lt: filters.lead_value.value };
    } else if (filters.lead_value.operator === 'between') {
      query.lead_value = { $gte: filters.lead_value.value[0], $lte: filters.lead_value.value[1] };
    }
  }

  if (filters.is_qualified) {
    if (filters.is_qualified.operator === 'equals') {
      query.is_qualified = filters.is_qualified.value;
    }
  }

  if (filters.created_at) {
    const date = new Date(filters.created_at.value);
    if (filters.created_at.operator === 'on') {
      const startOfDay = new Date(date.setHours(0, 0, 0, 0));
      const endOfDay = new Date(date.setHours(23, 59, 59, 999));
      query.createdAt = { $gte: startOfDay, $lte: endOfDay };
    } else if (filters.created_at.operator === 'before') {
      query.createdAt = { $lt: date };
    } else if (filters.created_at.operator === 'after') {
      query.createdAt = { $gt: date };
    } else if (filters.created_at.operator === 'between') {
      const startDate = new Date(filters.created_at.value[0]);
      const endDate = new Date(filters.created_at.value[1]);
      query.createdAt = { $gte: startDate, $lte: endDate };
    }
  }

  if (filters.last_activity_at) {
    const date = new Date(filters.last_activity_at.value);
    if (filters.last_activity_at.operator === 'on') {
      const startOfDay = new Date(date.setHours(0, 0, 0, 0));
      const endOfDay = new Date(date.setHours(23, 59, 59, 999));
      query.last_activity_at = { $gte: startOfDay, $lte: endOfDay };
    } else if (filters.last_activity_at.operator === 'before') {
      query.last_activity_at = { $lt: date };
    } else if (filters.last_activity_at.operator === 'after') {
      query.last_activity_at = { $gt: date };
    } else if (filters.last_activity_at.operator === 'between') {
      const startDate = new Date(filters.last_activity_at.value[0]);
      const endDate = new Date(filters.last_activity_at.value[1]);
      query.last_activity_at = { $gte: startDate, $lte: endDate };
    }
  }

  return query;
};

// GET /leads - List leads with pagination and filters
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    // Parse filters from query parameters
    let filters = {};
    if (req.query.filters) {
      try {
        filters = JSON.parse(req.query.filters);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: 'Invalid filters format'
        });
      }
    }

    // Build query
    const query = buildFilterQuery(filters, req.user._id);

    // Get total count for pagination
    const total = await Lead.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    // Get leads with pagination
    const leads = await Lead.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: leads,
      page,
      limit,
      total,
      totalPages
    });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching leads'
    });
  }
});

// GET /leads/:id - Get single lead
router.get('/:id', async (req, res) => {
  try {
    const lead = await Lead.findOne({
      _id: req.params.id,
      created_by: req.user._id
    });

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    res.status(200).json({
      success: true,
      data: lead
    });
  } catch (error) {
    console.error('Get lead error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid lead ID'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while fetching lead'
    });
  }
});

// POST /leads - Create new lead
router.post('/', async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      company,
      city,
      state,
      source,
      status,
      score,
      lead_value,
      last_activity_at,
      is_qualified
    } = req.body;

    // Validate required fields
    const requiredFields = [
      'first_name', 'last_name', 'email', 'phone', 
      'company', 'city', 'state', 'source', 'score', 'lead_value'
    ];
    
    for (const field of requiredFields) {
      if (!req.body[field] && req.body[field] !== 0) {
        return res.status(400).json({
          success: false,
          message: `${field} is required`
        });
      }
    }

    // Check if lead with email already exists
    const existingLead = await Lead.findOne({ email });
    if (existingLead) {
      return res.status(400).json({
        success: false,
        message: 'Lead with this email already exists'
      });
    }

    // Create new lead
    const lead = new Lead({
      first_name,
      last_name,
      email,
      phone,
      company,
      city,
      state,
      source,
      status: status || 'new',
      score,
      lead_value,
      last_activity_at: last_activity_at || null,
      is_qualified: is_qualified || false,
      created_by: req.user._id
    });

    await lead.save();

    res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: lead
    });
  } catch (error) {
    console.error('Create lead error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Lead with this email already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while creating lead'
    });
  }
});

// PUT /leads/:id - Update lead
router.put('/:id', async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      company,
      city,
      state,
      source,
      status,
      score,
      lead_value,
      last_activity_at,
      is_qualified
    } = req.body;

    // Find and update lead
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, created_by: req.user._id },
      {
        first_name,
        last_name,
        email,
        phone,
        company,
        city,
        state,
        source,
        status,
        score,
        lead_value,
        last_activity_at,
        is_qualified
      },
      { new: true, runValidators: true }
    );

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Lead updated successfully',
      data: lead
    });
  } catch (error) {
    console.error('Update lead error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid lead ID'
      });
    }
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Lead with this email already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while updating lead'
    });
  }
});

// DELETE /leads/:id - Delete lead
router.delete('/:id', async (req, res) => {
  try {
    const lead = await Lead.findOneAndDelete({
      _id: req.params.id,
      created_by: req.user._id
    });

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Lead deleted successfully'
    });
  } catch (error) {
    console.error('Delete lead error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid lead ID'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while deleting lead'
    });
  }
});

module.exports = router;

