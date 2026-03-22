const Group = require("../model/Groups");

exports.createGroup = async (req, res) => {
  try {
    const group = await Group.create({
      name: req.body.name,
      members: [req.user.id],
      createdBy: req.user.id,
    });
    res.json(group);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user.id });
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};