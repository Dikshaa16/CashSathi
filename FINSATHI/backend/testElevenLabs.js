/**
 * ElevenLabs Voice ID Test Script
 * Run this to verify your voice ID and API key are working
 */

require('dotenv').config();

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const ELEVENLABS_VOICE_ID = process.env.ELEVENLABS_VOICE_ID;

console.log('🔍 Testing ElevenLabs Configuration...\n');
console.log('API Key:', ELEVENLABS_API_KEY ? `${ELEVENLABS_API_KEY.substring(0, 10)}...` : '❌ NOT FOUND');
console.log('Voice ID:', ELEVENLABS_VOICE_ID || '❌ NOT FOUND');
console.log('');

if (!ELEVENLABS_API_KEY) {
  console.error('❌ ELEVENLABS_API_KEY not found in .env file!');
  process.exit(1);
}

if (!ELEVENLABS_VOICE_ID) {
  console.error('❌ ELEVENLABS_VOICE_ID not found in .env file!');
  process.exit(1);
}

async function testVoiceID() {
  try {
    console.log('📋 Step 1: Fetching available voices...\n');
    
    const voicesResponse = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY
      }
    });

    if (!voicesResponse.ok) {
      const error = await voicesResponse.text();
      console.error('❌ Failed to fetch voices:', voicesResponse.status, error);
      return;
    }

    const voicesData = await voicesResponse.json();
    console.log(`✅ Found ${voicesData.voices.length} available voices:\n`);
    
    voicesData.voices.forEach((voice, index) => {
      const isSelected = voice.voice_id === ELEVENLABS_VOICE_ID;
      console.log(`${isSelected ? '👉' : '  '} ${index + 1}. ${voice.name}`);
      console.log(`     ID: ${voice.voice_id}`);
      console.log(`     Category: ${voice.category || 'N/A'}`);
      if (isSelected) {
        console.log('     ⭐ THIS IS YOUR SELECTED VOICE');
      }
      console.log('');
    });

    // Check if the configured voice ID exists
    const selectedVoice = voicesData.voices.find(v => v.voice_id === ELEVENLABS_VOICE_ID);
    
    if (!selectedVoice) {
      console.error('❌ ERROR: Your configured voice ID does NOT exist in your account!');
      console.error(`   Configured: ${ELEVENLABS_VOICE_ID}`);
      console.error('\n💡 Solution: Copy a valid voice_id from the list above and update your .env file');
      return;
    }

    console.log(`✅ Voice ID is valid: "${selectedVoice.name}"\n`);

    // Test TTS with the voice
    console.log('🎤 Step 2: Testing Text-to-Speech with your voice...\n');
    
    const testText = 'Hello! This is a test of your voice configuration.';
    console.log(`   Text: "${testText}"`);
    console.log('   Generating audio...\n');

    const ttsResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}/stream?optimize_streaming_latency=2&output_format=pcm_16000`,
      {
        method: 'POST',
        headers: {
          'Accept': 'audio/pcm',
          'Content-Type': 'application/json',
          'xi-api-key': ELEVENLABS_API_KEY
        },
        body: JSON.stringify({
          text: testText,
          model_id: 'eleven_turbo_v2_5',
          voice_settings: {
            stability: 0.50,
            similarity_boost: 0.75,
            style: 0.0,
            use_speaker_boost: true
          }
        })
      }
    );

    if (!ttsResponse.ok) {
      const error = await ttsResponse.text();
      console.error('❌ TTS generation failed:', ttsResponse.status);
      console.error('   Error:', error);
      
      if (ttsResponse.status === 401) {
        console.error('\n💡 Your API key is invalid or expired');
      } else if (ttsResponse.status === 404) {
        console.error('\n💡 Voice ID not found - it may have been deleted');
      } else if (ttsResponse.status === 429) {
        console.error('\n💡 Rate limit exceeded - wait a moment and try again');
      }
      return;
    }

    // Read the audio stream
    const reader = ttsResponse.body.getReader();
    let totalBytes = 0;
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.length;
    }

    console.log(`✅ Audio generated successfully!`);
    console.log(`   Size: ${totalBytes} bytes (${(totalBytes / 1024).toFixed(2)} KB)`);
    console.log(`   Duration: ~${(totalBytes / 32000).toFixed(2)} seconds`);
    console.log('');
    console.log('🎉 SUCCESS! Your ElevenLabs configuration is working correctly!\n');
    console.log('✅ Voice ID is valid');
    console.log('✅ API key is working');
    console.log('✅ TTS generation successful');
    console.log('✅ Audio output is being generated');
    console.log('');
    console.log('💡 If you\'re still not hearing audio in the app:');
    console.log('   1. Check browser console for errors');
    console.log('   2. Verify audio playback is not muted');
    console.log('   3. Check browser audio permissions');
    console.log('   4. Restart the backend server');
    console.log('   5. Clear browser cache and reload');

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
    console.error('\n💡 Common issues:');
    console.error('   - Check your internet connection');
    console.error('   - Verify API key is correct');
    console.error('   - Ensure .env file is in backend folder');
    console.error('   - Restart backend after changing .env');
  }
}

// Run the test
testVoiceID();
