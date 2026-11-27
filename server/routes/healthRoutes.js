const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Smart Tele-Health API is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;