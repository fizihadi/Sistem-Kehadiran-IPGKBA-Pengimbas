const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx6MRHQgzAI_QJOtn2s9EyBPmVp8BoK3ECKrAAVLibFvRQLN4_HTt3LIvF8FudYFI3uBQ/exec";
let isScanning = true;

function onScanSuccess(scannedCode) {
  if (!isScanning) return;
  isScanning = false;

  let logDiv = document.getElementById('log');
  let doneBtn = document.getElementById('doneBtn');
  let successSound = document.getElementById('successSound');

  logDiv.style.color = "#ffd700"; // Yellow
  logDiv.innerText = "Mengesahkan Kehadiran..";

  fetch(GOOGLE_SCRIPT_URL + "?action=scan&code=" + encodeURIComponent(scannedCode))
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        // 🔊 Play Audio 
        if (successSound) {
          successSound.currentTime = 0; 
          successSound.play().catch(err => console.log("Audio play blocked by browser:", err));
        }

        logDiv.style.color = "#00ff66"; // Green
        logDiv.innerText = "✅ Hadir: " + data.name + " | Kelas: " + data.className + " (" + data.matric + ")";
        
        // Tunjuk Butang Done
        doneBtn.style.display = "block";
      } else {
        logDiv.style.color = "#ff4444"; // Red
        logDiv.innerText = "❌ QR kod tidak sah!";
        
        // If not dia akan reset
        setTimeout(resetScanner, 3000);
      }
    })
    .catch(err => {
      logDiv.style.color = "#ff4444";
      logDiv.innerText = "Error: " + err.message;
      setTimeout(resetScanner, 3000);
    });
}

function resetScanner() {
  let logDiv = document.getElementById('log');
  let doneBtn = document.getElementById('doneBtn');

  logDiv.style.color = "#ffffff";
  logDiv.innerText = "Sedia untuk imbasan seterusnya";
  doneBtn.style.display = "none";
  
  isScanning = true;
}

let html5QrcodeScanner = new Html5QrcodeScanner(
  "reader", 
  { 
    fps: 10, 
    qrbox: { width: 250, height: 250 } 
  }, 
  false
);

html5QrcodeScanner.render(onScanSuccess);
