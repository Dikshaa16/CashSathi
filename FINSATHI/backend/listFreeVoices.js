/**
 * List Free ElevenLabs Voices
 * This script shows which voices work with your free account
 */

require('dotenv').config();

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;

console.log('🎤 Fetching your available ElevenLabs voices...\n');

if (!ELEVENLABS_API_KEY) {
  console.error('❌ ELEVENLABS_API_KEY not found in .env file!');
  process.exit(1);
}

async function listVoices() {
  try {
    const response = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY
      }
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('❌ Failed to fetch voices:', response.status, error);
      return;
    }

    const data = await response.json();
    
    console.log(`✅ Found ${data.voices.length} voices in your account\n`);
    console.log('=' .repeat(80));
    console.log('FREE-TIER COMPATIBLE VOICES (Pre-made by ElevenLabs)');
    console.log('=' .repeat(80));
    console.log('');

    // Common free voices
    const freeVoices = [
      { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel', gender: 'Female', accent: 'American' },
      { id: '29vD33N1CtxCmqQRPOHJ', name: 'Drew', gender: 'Male', accent: 'American' },
      { id: '2EiwWnXFnvU5JabPnv8n', name: 'Clyde', gender: 'Male', accent: 'American' },
      { id: '5Q0t7uMcjvnagumLfvZi', name: 'Paul', gender: 'Male', accent: 'American' },
      { id: 'AZnzlk1XvdvUeBnXmlld', name: 'Domi', gender: 'Female', accent: 'American' },
      { id: 'CYw3kZ02Hs0563khs1Fj', name: 'Dave', gender: 'Male', accent: 'British' },
      { id: 'D38z5RcWu1voky8WS1ja', name: 'Fin', gender: 'Male', accent: 'Irish' },
      { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Sarah', gender: 'Female', accent: 'American' },
      { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni', gender: 'Male', accent: 'American' },
      { id: 'GBv7mTt0atIp3Br8iCZE', name: 'Thomas', gender: 'Male', accent: 'American' },
      { id: 'IKne3meq5aSn9XLyUdCD', name: 'Charlie', gender: 'Male', accent: 'Australian' },
      { id: 'JBFqnCBsd6RMkjVDRZzb', name: 'George', gender: 'Male', accent: 'British' },
      { id: 'LcfcDJNUP1GQjkzn1xUU', name: 'Emily', gender: 'Female', accent: 'American' },
      { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli', gender: 'Female', accent: 'American' },
      { id: 'N2lVS1w4EtoT3dr4eOWO', name: 'Callum', gender: 'Male', accent: 'American' },
      { id: 'ODq5zmih8GrVes37Dizd', name: 'Patrick', gender: 'Male', accent: 'American' },
      { id: 'SOYHLrjzK2X1ezoPC6cr', name: 'Harry', gender: 'Male', accent: 'American' },
      { id: 'TX3LPaxmHKxFdv7VOQHJ', name: 'Liam', gender: 'Male', accent: 'American' },
      { id: 'ThT5KcBeYPX3keUQqHPh', name: 'Dorothy', gender: 'Female', accent: 'British' },
      { id: 'TxGEqnHWrfWFTfGW9XjX', name: 'Josh', gender: 'Male', accent: 'American' },
      { id: 'VR6AewLTigWG4xSOukaG', name: 'Arnold', gender: 'Male', accent: 'American' },
      { id: 'XB0fDUnXU5powFXDhCwa', name: 'Charlotte', gender: 'Female', accent: 'English-Swedish' },
      { id: 'Xb7hH8MSUJpSbSDYk0k2', name: 'Alice', gender: 'Female', accent: 'British' },
      { id: 'XrExE9yKIg1WjnnlVkGX', name: 'Matilda', gender: 'Female', accent: 'American' },
      { id: 'Yko7PKHZNXotIFUBG7I9', name: 'Matthew', gender: 'Male', accent: 'British' },
      { id: 'ZQe5CZNOzWyzPSCn5a3c', name: 'James', gender: 'Male', accent: 'Australian' },
      { id: 'Zlb1dXrM653N07WRdFW3', name: 'Joseph', gender: 'Male', accent: 'British' },
      { id: 'bVMeCyTHy58xNoL34h3p', name: 'Jeremy', gender: 'Male', accent: 'American-Irish' },
      { id: 'flq6f7yk4E4fJM5XTYuZ', name: 'Michael', gender: 'Male', accent: 'American' },
      { id: 'g5CIjZEefAph4nQFvHAz', name: 'Ethan', gender: 'Male', accent: 'American' },
      { id: 'jBpfuIE2acCO8z3wKNLl', name: 'Gigi', gender: 'Female', accent: 'American' },
      { id: 'jsCqWAovK2LkecY7zXl4', name: 'Freya', gender: 'Female', accent: 'American' },
      { id: 'nPczCjzI2devNBz1zQrb', name: 'Brian', gender: 'Male', accent: 'American' },
      { id: 'oWAxZDx7w5VEj9dCyTzz', name: 'Grace', gender: 'Female', accent: 'American-Southern' },
      { id: 'onwK4e9ZLuTAKqWW03F9', name: 'Daniel', gender: 'Male', accent: 'British' },
      { id: 'pFZP5JQG7iQjIQuC4Bku', name: 'Lily', gender: 'Female', accent: 'British' },
      { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam', gender: 'Male', accent: 'American' },
      { id: 't0jbNlBVZ17f02VDIeMI', name: 'Jessie', gender: 'Male', accent: 'American' },
      { id: 'yoZ06aMxZJJ28mfd3POQ', name: 'Sam', gender: 'Male', accent: 'American' },
      { id: 'z9fAnlkpzviPz146aGWa', name: 'Glinda', gender: 'Female', accent: 'American' },
      { id: 'zrHiDhphv9ZnVXBqCLjz', name: 'Bill', gender: 'Male', accent: 'American' }
    ];

    let foundCount = 0;
    freeVoices.forEach((voice, index) => {
      const exists = data.voices.find(v => v.voice_id === voice.id);
      if (exists) {
        foundCount++;
        console.log(`${index + 1}. ${voice.name} (${voice.gender}, ${voice.accent})`);
        console.log(`   Voice ID: ${voice.id}`);
        console.log(`   ✅ Available in your account`);
        console.log('');
      }
    });

    console.log('=' .repeat(80));
    console.log('YOUR CUSTOM/CLONED VOICES');
    console.log('=' .repeat(80));
    console.log('');

    const customVoices = data.voices.filter(v => 
      !freeVoices.find(fv => fv.id === v.voice_id)
    );

    if (customVoices.length === 0) {
      console.log('   (No custom voices found)');
      console.log('');
    } else {
      customVoices.forEach((voice, index) => {
        console.log(`${index + 1}. ${voice.name}`);
        console.log(`   Voice ID: ${voice.voice_id}`);
        console.log(`   Category: ${voice.category || 'Custom'}`);
        
        // Check if it's a library voice
        if (voice.category === 'professional' || voice.category === 'high_quality') {
          console.log(`   ⚠️  LIBRARY VOICE - Requires paid plan for API access`);
        } else {
          console.log(`   ✅ Should work with free plan`);
        }
        console.log('');
      });
    }

    console.log('=' .repeat(80));
    console.log('RECOMMENDED VOICES FOR YOUR APP');
    console.log('=' .repeat(80));
    console.log('');
    console.log('For a financial assistant, we recommend:');
    console.log('');
    console.log('1. Rachel (Female, Professional)');
    console.log('   ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM');
    console.log('');
    console.log('2. Adam (Male, Deep & Clear) - DEFAULT');
    console.log('   ELEVENLABS_VOICE_ID=pNInz6obpgDQGcFmaJgB');
    console.log('');
    console.log('3. Sarah (Female, Friendly)');
    console.log('   ELEVENLABS_VOICE_ID=EXAVITQu4vr4xnSDxMaL');
    console.log('');
    console.log('4. Thomas (Male, Authoritative)');
    console.log('   ELEVENLABS_VOICE_ID=GBv7mTt0atIp3Br8iCZE');
    console.log('');
    console.log('=' .repeat(80));
    console.log('');
    console.log('💡 To change voice:');
    console.log('   1. Copy a Voice ID from above');
    console.log('   2. Update ELEVENLABS_VOICE_ID in backend/.env');
    console.log('   3. Restart your backend server');
    console.log('');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

listVoices();
