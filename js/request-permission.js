/**
 * Request Permission Script
 * This page opens in a full tab to properly request microphone permission
 * Once granted, the side panel can use the microphone
 */

const allowBtn = document.getElementById('allowBtn');
const statusDiv = document.getElementById('status');

allowBtn.addEventListener('click', async () => {
  allowBtn.disabled = true;
  allowBtn.textContent = 'Requesting permission...';

  try {
    // Request microphone access
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        sampleRate: 44100
      }
    });

    // Success! Stop the stream immediately (we just needed the permission)
    stream.getTracks().forEach(track => track.stop());

    // Store permission status
    await chrome.storage.local.set({ microphonePermissionGranted: true });

    // Show success message
    statusDiv.className = 'status success';
    statusDiv.textContent = '✓ Microphone access granted! You can close this tab and use the extension.';

    allowBtn.textContent = 'Permission Granted';

    // Auto-close this tab after 2 seconds
    setTimeout(() => {
      window.close();
    }, 2000);

  } catch (error) {
    console.error('Permission denied:', error);

    statusDiv.className = 'status error';
    statusDiv.textContent = '✗ Microphone access was denied. Please try again and click "Allow" when prompted.';

    allowBtn.disabled = false;
    allowBtn.textContent = 'Try Again';
  }
});
