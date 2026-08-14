const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzRLXBGSxjCn8jiNY-t1LRYU0-7t4VdlRs__E2ydmSqv_DO_8_wxrWd7HIvVSCpvbJMWw/exec";

// 🔑 CHANGE THIS PASSCODE FOR EVERY NEW PROGRAM / EVENT
const CURRENT_PROGRAM_PASSCODE = "TESLB"; 

let isScanning = true;
let html5QrcodeScanner = null;

// Validate password
function checkPasscode() {
  let enteredPass = document.getElementById("passcodeInput").value.trim();
  let errorDiv = document.getElementById("authError");

  if (enteredPass === CURRENT_PROGRAM_PASSCODE) {
    document.getElementById("authOverlay").style.display = "none";
    document.getElementById("scannerContainer").style.display = "block";
    startScanner();
  } else {
    errorDiv.innerText = "Alamak salah password ni";
  }
}

// Enter
document.getElementById("passcodeInput").addEventListener("keypress", function(e) {
  if (e.key === "Enter") {
    checkPasscode();
  }
});

function startScanner() {
  html5QrcodeScanner = new Html5QrcodeScanner(
    "reader", 
    { fps: 10, qrbox: { width: 250, height: 250 } }, 
    false
  );
  html5QrcodeScanner.render(onScanSuccess);
}

function onScanSuccess(scannedCode) {
  if (!isScanning) return;
  isScanning = false;

  let logDiv = document.getElementById('log');
  let doneBtn = document.getElementById('doneBtn');
  let successSound = document.getElementById('successSound');

  logDiv.style.color = "#ffd700";
  logDiv.innerText = "Mengesahkan Kehadiran..";

  fetch(GOOGLE_SCRIPT_URL + "?action=scan&code=" + encodeURIComponent(scannedCode))
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        if (successSound) {
          successSound.currentTime = 0;
          successSound.play().catch(err => console.log("Audio block:", err));
        }

        logDiv.style.color = "#00ff66";
        logDiv.innerText = "Hadir: " + data.name + " | Kelas: " + data.className + " (" + data.matric + ")";
        doneBtn.style.display = "block";
      } else {
        logDiv.style.color = "#ff4444";
        logDiv.innerText = "Alamak " + (data.message || "QR kod tidak sah!");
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

// ⌨️ Enter Key Listener
document.addEventListener("keydown", function(event) {
  // Check kat sini
  if (event.key === "Enter" && !isScanning) {
    let doneBtn = document.getElementById('doneBtn');
    
    // Butang Selesai
    if (doneBtn && doneBtn.style.display !== "none") {
      event.preventDefault();
      resetScanner();
    }
  }
});
