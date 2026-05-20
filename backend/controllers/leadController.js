const pool = require('../config/db');

const createLead = async (req, res) => {
  const { name, phone, email, location, property_type, estimated_system_size, source } = req.body;

  if ( !name || !phone || !email || !location || !property_type || !source ) {
    return res.status(400).json({
      message: "All required fields must be filled"
    });
  }

  if (!/^\d{10}$/.test(phone)) {
    return res.status(400).json({
      message: "Invalid phone number"
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return res.status(400).json({
      message: "Invalid email format"
    });
  }

  if (
    estimated_system_size < 1 ||
    estimated_system_size > 100
  ) {
    return res.status(400).json({
      message: "System size must be between 1 and 100"
    });
  }

  try {
    console.log('working in create lead ');
    
    const result = await pool.query(
      `
      INSERT INTO leads
      (
        name,
        phone,
        email,
        location,
        property_type,
        estimated_system_size,
        source
      )
      VALUES
      ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
      `,
      [
        name,
        phone,
        email,
        location,
        property_type,
        estimated_system_size,
        source
      ]
    );

    res.status(201).json({
      message: "Lead created successfully",
      lead: result.rows[0]
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const getLeads = async (req, res) => {

  try {

    const result = await pool.query(
      `
      SELECT * FROM leads
      ORDER BY created_at DESC
      `
    );

    res.status(200).json(result.rows);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const getLeadById = async (req, res) => {

  const { id } = req.params;

  try {

    const result = await pool.query(
      `
      SELECT * FROM leads
      WHERE id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Lead not found"
      });
    }

    res.status(200).json(result.rows[0]);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const updateLead = async (req, res) => {

  const { id } = req.params;

  const {
    name,
    phone,
    email,
    location,
    property_type,
    estimated_system_size,
    source
  } = req.body;

  try {

    const result = await pool.query(
      `
      UPDATE leads
      SET
        name = $1,
        phone = $2,
        email = $3,
        location = $4,
        property_type = $5,
        estimated_system_size = $6,
        source = $7,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
      RETURNING *
      `,
      [
        name,
        phone,
        email,
        location,
        property_type,
        estimated_system_size,
        source,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Lead not found"
      });
    }

    res.status(200).json({
      message: "Lead updated successfully",
      lead: result.rows[0]
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const updateLeadStatus = async (req, res) => {

  const { id } = req.params;

  const { status } = req.body;

  try {

    const result = await pool.query(
      `
      UPDATE leads
      SET
        status = $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
      `,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Lead not found"
      });
    }

    res.status(200).json({
      message: "Status updated successfully",
      lead: result.rows[0]
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const deleteLead = async (req, res) => {

  const { id } = req.params;

  try {

    const result = await pool.query(
      `
      DELETE FROM leads
      WHERE id = $1
      RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Lead not found"
      });
    }

    res.status(200).json({
      message: "Lead deleted successfully"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const getDashboardStats = async (req, res) => {

  try {

    const totalLeadsQuery =
      await pool.query(
        `SELECT COUNT(*) FROM leads`
      );

    const wonLeadsQuery =
      await pool.query(
        `
        SELECT COUNT(*)
        FROM leads
        WHERE status = 'Won'
        `
      );

    const recentLeadsQuery =
      await pool.query(
        `
        SELECT *
        FROM leads
        ORDER BY created_at DESC
        LIMIT 5
        `
      );

    const statusBreakdownQuery =
      await pool.query(
        `
        SELECT status, COUNT(*)
        FROM leads
        GROUP BY status
        `
      );

    const totalLeads =
      Number(totalLeadsQuery.rows[0].count);

    const wonLeads =
      Number(wonLeadsQuery.rows[0].count);

    const conversionRate =
      totalLeads === 0
        ? 0
        : ((wonLeads / totalLeads) * 100).toFixed(2);

    res.status(200).json({
      totalLeads,
      wonLeads,
      conversionRate,
      recentLeads: recentLeadsQuery.rows,
      statusBreakdown: statusBreakdownQuery.rows
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

module.exports = {
    createLead,
    getLeads,
    getLeadById,
    updateLead,
    updateLeadStatus,
    deleteLead,
    getDashboardStats

}