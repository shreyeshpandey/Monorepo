const express = require('express');
const path = require('path');
const AWS = require('aws-sdk');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express();
app.use(bodyParser.json());

app.use(express.static(path.join(__dirname, 'dist')));
const askBedrecok = async (req, res) => {
  const bedrock = new AWS.BedrockRuntime({
    region: 'us-east-2',
    accessKeyId: req?.body?.accessKeyId,
    secretAccessKey: req?.body?.secretAccessKey,
    sessionToken:  req?.body?.sessionToken
  });

  const modelId =  'us.anthropic.claude-3-5-haiku-20241022-v1:0';


    try {
     const response = await bedrock
      .invokeModel({
        modelId,
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify(req?.body?.bodyData),
      })
      .promise();

    const responseBody = JSON.parse(response?.body?.toString());
    res.json({ message: responseBody});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Bedrock request failed' });
  }
}
app.post('/ask', async (req, res) => {
  await askBedrecok(req, res);
});

app.post('/testlensai/cohere', async (req, res) => {
  const { apiKey, bodyData } = req.body;
  if (!apiKey) {
    return res.status(400).json({ error: 'Cohere API Key is required' });
  }

  try {
    const response = await axios.post('https://api.cohere.com/v2/chat', bodyData, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });
    res.json(response.data);
  } catch (err) {
    console.error('Cohere proxy error:', err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ 
      error: 'Cohere request failed', 
      details: err.response?.data || err.message 
    });
  }
});

app.get('/testlensai/*', function (req, res) {
  res.sendFile(path.join(__dirname, 'dist/index.html'));
});

app.get('/testlensai/health', function (req, res) {
  res.send('Success!');
});

app.get('/*', async function (req, res) {
  if(req.url.includes('ask')){
    await askBedrecok(req, res);
  } else {
    res.sendFile(path.join(__dirname, 'dist/index.html'));
  }
});

app.listen(process.env.PORT || 8080, () => {
  // eslint-disable-next-line no-console
  console.log(`website running on port ${process.env.PORT || 8080}`);
});
