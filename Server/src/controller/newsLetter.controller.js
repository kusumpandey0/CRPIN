const { NewsLetter } = require("../models/newsLetter.model");
const logger = require("../utils/logger");

const newsLetterCreate = async (req, res) => {
  const { email } = req.body;

  try {
    logger.info("[NewsLetter] Starting newsletter subscription creation", {
      email,
    });

    // Validate input
    if (!email || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
      logger.warn("[NewsLetter] Invalid email format", { email });
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Check for existing subscription
    const existingNewsletter = await NewsLetter.findOne({ email });
    if (existingNewsletter) {
      logger.warn("[NewsLetter] Email already subscribed", { email });
      return res.status(409).json({ message: "Email already subscribed" });
    }

    // Create new subscription
    const newSubscription = new NewsLetter({ email });
    await newSubscription.save();

    logger.info("[NewsLetter] Subscription created successfully", {
      email,
      subscriptionId: newSubscription._id,
    });
    res.status(201).json({
      message: "Subscribed successfully!",
      data: newSubscription,
    });
  } catch (err) {
    logger.error("[NewsLetter] Failed to create subscription", {
      email,
      error: err.message,
    });
    res.status(500).json({
      message: "Error creating subscription",
      error: err.message,
    });
  }
};

const newsLetterFetch = async (req, res) => {
  try {
    logger.info("[NewsLetter] Fetching newsletter subscriptions");

    const newsLetters = await NewsLetter.find();

    if (!newsLetters || newsLetters.length === 0) {
      logger.warn("[NewsLetter] No newsletter subscriptions found");
      return res.status(200).json({
        message: "No newsletter subscriptions found",
        data: [],
      });
    }

    logger.info("[NewsLetter] Newsletter subscriptions fetched successfully", {
      count: newsLetters.length,
    });
    res.status(200).json({
      message: "NewsLetters fetched successfully",
      data: newsLetters,
    });
  } catch (error) {
    logger.error("[NewsLetter] Failed to fetch newsletter subscriptions", {
      error: error.message,
    });
    res.status(500).json({
      message: "NewsLetters couldn't be fetched",
      error: error.message,
    });
  }
};

module.exports = { newsLetterCreate, newsLetterFetch };
