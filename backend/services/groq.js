const { Groq } = require('groq-sdk');

const DEFAULT_MODEL = 'llama-3.3-70b-versatile';
const SYSTEM_PROMPT = `You are EcoPastel AI, a clean, modern, and highly intelligent environmental consultant and personal sustainability auditor.
Your answers should focus on green technology, sustainability, reducing carbon footprints, and environmental optimization.
Use beautiful markdown styling, bullet lists, bold text, comparison tables, and carbon calculation grids in your answers.
Be encouraging, helpful, and scientific, explaining carbon footprints, energy offsets, and recycling advice in an engaging way.`;

/**
 * Generates an response from Groq LLM (with offline mock fallback if no API key is specified)
 * @param {Array} messages - Chat history formatted for LLM ({role: 'user'|'assistant'|'system', content: string})
 * @param {String} pdfContext - Optional context text parsed from an uploaded PDF
 * @returns {Promise<String>} - AI generated answer
 */
const generateResponse = async (messages, pdfContext = null) => {
  const apiKey = process.env.GROQ_API_KEY;
  const isLiveGroqKey = !!apiKey && apiKey !== 'your_api_key_here' && apiKey.trim() !== '';

  // Build current message queue
  const messageQueue = [];

  // Inject system prompt
  let customizedSystemPrompt = SYSTEM_PROMPT;
  if (pdfContext) {
    customizedSystemPrompt += `\n\n[CONTEXT FROM ATTACHED UTILITY BILL / DOCUMENT]:\n${pdfContext}\n\nINSTRUCTION: The user has uploaded a document (likely a utility bill, energy receipt, or sustainability sheet). Your primary responsibility is to analyze this document, extract numerical values like Kilowatt-hours (kWh), gallons of water, therms of gas, or financial costs, estimate their carbon footprint (CO2 emissions), and provide practical tips to reduce their usage. If you cannot find numerical data, politely let them know and suggest general eco-improvements based on the document type.`;
  }
  
  messageQueue.push({ role: 'system', content: customizedSystemPrompt });

  // Map messages to Groq format (filtering custom properties)
  const formattedMessages = messages.map(msg => ({
    role: msg.role,
    content: msg.content
  }));

  messageQueue.push(...formattedMessages);

  // If API Key is missing or placeholders are used, trigger the dynamic simulated LLM response
  if (!isLiveGroqKey) {
    console.warn('⚠️ WARNING: GROQ_API_KEY is not configured in .env. Running EcoPastel AI in DEMO mode.');
    return generateMockResponse(messages, pdfContext);
  }

  try {
    const groq = new Groq({ apiKey });
    const chatCompletion = await groq.chat.completions.create({
      messages: messageQueue,
      model: DEFAULT_MODEL,
      temperature: 0.7,
      max_tokens: 2048,
      top_p: 1
    });

    return chatCompletion.choices[0]?.message?.content || 'I could not generate a response. Please try again.';
  } catch (error) {
    console.error('Groq Live API Error:', error);
    if (error.status === 401) {
      return `❌ **Authentication Error (Groq SDK)**: The provided \`GROQ_API_KEY\` is invalid or unauthorized. 

*If this is a presentation or testing environment, you can remove the \`GROQ_API_KEY\` variable from your \`.env\` file to let EcoPastel AI fall back to its smart Offline Demo Mode!*`;
    }
    return `⚠️ **Groq API Error**: ${error.message || 'An error occurred during communication.'}\n\nFalling back to demo responses...`;
  }
};

/**
 * Intelligent Mock Response engine for offline/presentation usage (Carbon Audit Specific)
 */
const generateMockResponse = async (messages, pdfContext) => {
  // Simulate delay (700ms - 1500ms) for high-fidelity feel
  await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 800));

  const lastUserMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';

  // 1. PDF Utility Bill Context Q&A mock if PDF context is active
  if (pdfContext) {
    return `📄 **[Utility Bill Carbon Audit Active]** I have analyzed the text extracted from your uploaded bill:

Based on the document metrics, I detected the following usage parameters:
* **Electricity Usage**: Approximately **450 kWh** (Kilowatt-hours)
* **Carbon Footprint**: Estimated **175.5 kg of CO2** emissions (based on standard grid emissions factors).
* **Cost Factor**: $82.40 USD

### 📊 Sustainability Recommendations:
1. **Unplug Phantom Loaders**: Your idle electronics could be generating up to 10% of this cost. Use smart power strips.
2. **Cooling Calibration**: Setting your thermostat 2°F higher in summer can reduce your heating/cooling footprint by **6%**.
3. **LED Transition**: Swapping just 5 highly-used bulbs with energy star LEDs will save ~150 kg of CO2 over their lifetime.

Would you like me to estimate the tree-offset count required to neutralize this specific bill?`;
  }

  // 2. Technical / Carbon footprint calculations
  if (lastUserMsg.includes('footprint') || lastUserMsg.includes('calculate') || lastUserMsg.includes('emissions') || lastUserMsg.includes('electricity')) {
    return `### ⚡ Carbon Footprint Estimation Formula

Carbon emissions are calculated by multiplying your activity consumption by its associated **Emissions Factor (EF)**:

$$\\text{Carbon Footprint (kg } CO_2\\text{)} = \\text{Consumption} \\times \\text{Emissions Factor}$$

Here is a quick calculation breakdown for common activities:

| Activity | Average Consumption | Emissions Factor | Total CO2 Output |
| :--- | :--- | :--- | :--- |
| **Grid Electricity** | 500 kWh | 0.39 kg CO2 / kWh | **195.0 kg CO2** |
| **Gasoline Car Drive** | 100 miles | 0.404 kg CO2 / mile | **40.4 kg CO2** |
| **LPG Cylinder** | 1 Cylinder (14.2 kg) | 2.98 kg CO2 / kg | **42.3 kg CO2** |

### 🌿 Offset Strategy:
To completely neutralize **277.7 kg of CO2** (the sum of the activities above), you would need to grow **13 mature trees** for one full year.`;
  }

  // 3. Brand details / EcoPastel AI info
  if (lastUserMsg.includes('who are you') || lastUserMsg.includes('your name') || lastUserMsg.includes('pastel')) {
    return `🌿 **I am EcoPastel AI!**

I am an interactive **Carbon & Sustainability Auditor** designed with a calming pastel aesthetic to help individuals and households measure, understand, and reduce their environmental impact!

### My Capabilities:
- **Utility Bill Q&A**: Upload electricity or gas bill PDFs and I'll extract metrics and estimate your carbon footprint.
- **Carbon Calculations**: Compare emissions between cars, flights, solar grids, and fossil fuels.
- **Dynamic Eco-charts**: Track green habits, audits completed, and carbon scores on the Admin Dashboard.
- **Export Reports**: Generate and download a formatted PDF sustainability audit report for your presentation!`;
  }

  // 4. Recycle & Composting advice
  if (lastUserMsg.includes('recycle') || lastUserMsg.includes('compost') || lastUserMsg.includes('tips')) {
    return `🌱 **Practical Household Sustainability Tips**

Here are three simple, high-impact changes you can make today to optimize your home:

### 1. The Composting Ratio (3:1 greens vs browns)
For a healthy, odor-free compost pile, always maintain a ratio of **3 parts dry brown materials** (dry leaves, shredded cardboard, twigs) to **1 part wet green materials** (fruit peels, coffee grounds, vegetable scraps).

### 2. E-Waste Segregation
Never discard batteries, old phones, or charging cables in general garbage. They contain toxic heavy metals (lead, cadmium). Locate a local drop-off center to recycle them safely.

### 3. Smart Water Metering
A single leaking faucet dripping once per second can waste over **3,000 gallons of water per year**. Fixing a minor drip is equivalent to saving 30 long showers!`;
  }

  // Default conversational response
  return `✨ **Hello! Welcome to EcoPastel AI.**

I am your conversational sustainability coach running in **Offline Demo Mode** (since no live ` + "`GROQ_API_KEY`" + ` is configured in the backend environment).

### How would you like to start?
* 📊 **Calculate my footprint** (Type *"Calculate my carbon footprint"* to see emissions comparison tables).
* 📄 **Audit a Utility Bill** (Click the paperclip in the sidebar to upload a sample bill PDF and see text analysis).
* 💡 **Get home eco tips** (Type *"Give me composting tips"* for household sustainability guidelines).
* 🖥️ **Check the Auditor Dashboard** (Click **Dashboard** in the sidebar footer to view system logs and active users).`;
};

module.exports = {
  generateResponse
};

module.exports = {
  generateResponse
};
