document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // PREMIUM SOUND DESIGN (WEB AUDIO SYNTH)
  // ==========================================
  let soundEnabled = false;
  const soundToggle = document.getElementById('sound-toggle');
  
  let audioCtx = null;
  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  function playClickSound() {
    if (!soundEnabled) return;
    initAudio();
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.05);
    
    gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
  }

  function playSlideSound() {
    if (!soundEnabled) return;
    initAudio();
    const bufferSize = audioCtx.sampleRate * 0.15;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = buffer;
    
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(150, audioCtx.currentTime + 0.15);
    
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.015, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
    
    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    noiseNode.start();
  }

  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      if (soundEnabled) {
        soundToggle.textContent = '🔊';
        soundToggle.style.borderColor = 'var(--text-charcoal)';
        initAudio();
        playClickSound();
      } else {
        soundToggle.textContent = '🔇';
        soundToggle.style.borderColor = 'var(--border-light)';
      }
    });
  }

  const hoverSoundSelectors = 'a, button, select, input, .showcase-card, .filter-btn, .edu-tab-btn, .planner-btn, #admin-login-trigger, #close-login-btn';
  document.querySelectorAll(hoverSoundSelectors).forEach(el => {
    el.addEventListener('mouseenter', playSlideSound);
    el.addEventListener('click', playClickSound);
  });

  // ==========================================
  // PREMIUM THEME SWITCHER
  // ==========================================
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('blueprint-theme');
      playClickSound();
    });
  }

  // ==========================================
  // SOLID RESPONSIVE CAD POINTER CURSOR
  // ==========================================
  const cursor = document.getElementById('cad-cursor');
  const cursorCoords = cursor ? cursor.querySelector('.cursor-coords') : null;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let currentX = mouseX;
  let currentY = mouseY;

  // ==========================================
  // ANDROID HAPTICS & VIBRATION (TAPTIC FEEDBACK)
  // ==========================================
  function triggerHaptic(type) {
    if ('vibrate' in navigator) {
      try {
        if (type === 'hover') {
          navigator.vibrate(10);
        } else if (type === 'click') {
          navigator.vibrate(35);
        }
      } catch (err) {
        // Suppress browser safety warnings
      }
    }
  }

  if (cursor) {
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    // Run responsive physics loop for cursor trailing
    function updateCursorPhysics() {
      const dx = mouseX - currentX;
      const dy = mouseY - currentY;
      
      // Fast, responsive tracking
      currentX += dx * 0.45; 
      currentY += dy * 0.45;
      
      cursor.style.transform = `translate(${currentX}px, ${currentY}px)`;
      requestAnimationFrame(updateCursorPhysics);
    }
    updateCursorPhysics();

    // Detect hovering states for cursor transformations
    const hoverables = document.querySelectorAll(hoverSoundSelectors);
    hoverables.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hovering');
        triggerHaptic('hover');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hovering');
      });
      el.addEventListener('click', () => {
        triggerHaptic('click');
      });
    });
  }

  // ==========================================
  // GPS REAL-TIME SUN POSITION & SHADOW PHYSICS (REMOVED AFTER GPS LOAD)
  // ==========================================
  let userLat = 23.3315;
  let userLon = 75.0407;
  let hasLocation = false;

  function updateSunShadows() {
    // If location is loaded, set natural shadows and clear real-time calculations
    if (hasLocation) {
      document.documentElement.style.setProperty('--shadow-dx', '4px');
      document.documentElement.style.setProperty('--shadow-dy', '6px');
      document.documentElement.style.setProperty('--shadow-blur', '22px');
      document.documentElement.style.setProperty('--shadow-color', 'rgba(0, 0, 0, 0.06)');
      if (cursorCoords) {
        cursorCoords.style.display = 'none'; // hide coords UI
      }
      return;
    }

    // Temporary calculations before location is fetched
    const now = new Date();
    const hours = now.getHours() + now.getMinutes() / 60;
    const angleRad = ((hours - 6) / 12) * Math.PI; 
    
    const dx = -Math.cos(angleRad) * 12;
    const dy = Math.sin(angleRad) * 6 + 3;
    const intensity = Math.sin(angleRad);
    const blur = Math.max(12, 22 - intensity * 10);
    const opacity = Math.max(0.06, 0.18 - intensity * 0.08);
    
    document.documentElement.style.setProperty('--shadow-dx', `${dx.toFixed(2)}px`);
    document.documentElement.style.setProperty('--shadow-dy', `${dy.toFixed(2)}px`);
    document.documentElement.style.setProperty('--shadow-blur', `${blur.toFixed(2)}px`);
    document.documentElement.style.setProperty('--shadow-color', `rgba(0, 0, 0, ${opacity.toFixed(2)})`);
  }

  // Fetch user location
  function requestGPSLocation() {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          userLat = position.coords.latitude;
          userLon = position.coords.longitude;
          hasLocation = true;
          updateSunShadows(); // instantly lock standard shadows and hide status
        },
        (error) => {
          hasLocation = true; // lock shadows to normal static values on error too
          updateSunShadows();
        }
      );
    } else {
      hasLocation = true;
      updateSunShadows();
    }
  }

  // Update shadow values
  updateSunShadows();

  // Trigger geolocation request on load
  setTimeout(requestGPSLocation, 1200);

  // ==========================================
  // LIVE CLOCK, HINDU CALENDAR & UJJAIN MAHAKAL AARTI TIMINGS
  // ==========================================
  const liveClockEl = document.getElementById('live-clock');
  const hinduCalEl = document.getElementById('hindu-calendar');
  const mahakalAartiEl = document.getElementById('mahakal-aarti');

  function updateAstroWidgets() {
    const now = new Date();
    
    // 1. Live Clock (Indian Standard Time or user local time)
    const options = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
    if (liveClockEl) {
      liveClockEl.textContent = `Time: ${now.toLocaleTimeString('en-IN', options)}`;
    }

    // 2. Hindu Calendar calculation (approximate Vikram Samvat & Tithi estimation)
    // Vikram Samvat is Gregorian Year + 57 years (approx)
    const vikramSamvat = now.getFullYear() + 57;
    // Hindu months estimation based on Gregorian months
    const hinduMonths = ["Chaitra", "Vaisakha", "Jyaistha", "Asadha", "Sravana", "Bhadrapada", "Asvina", "Kartika", "Margasirsa", "Pausa", "Magha", "Phalguna"];
    const monthIndex = (now.getMonth() + 9) % 12; // Chaitra starts around March/April
    const hinduMonth = hinduMonths[monthIndex];
    // Simple tithi cycle simulation (lunar cycle 1-30 based on date)
    const day = now.getDate();
    const tithiVal = (day % 15) === 0 ? 15 : (day % 15);
    const paksha = day <= 15 ? "Shukla Paksha" : "Krishna Paksha";
    
    if (hinduCalEl) {
      hinduCalEl.textContent = `Panchang: Vikram Samvat ${vikramSamvat} | ${hinduMonth} Tithi ${tithiVal} (${paksha})`;
    }

    // 3. Ujjain Mahakaleshwar Aarti Timings (Real-time highlight based on current time)
    // - Bhasma Aarti: 04:00 AM - 06:00 AM
    // - Morning Aarti: 07:00 AM - 07:30 AM
    // - Bhog Aarti: 10:00 AM - 11:15 AM
    // - Evening Sandhya Aarti: 07:00 PM - 07:45 PM
    // - Shayan Aarti: 10:30 PM - 11:00 PM
    const currentHour = now.getHours();
    const currentMin = now.getMinutes();
    const totalMins = currentHour * 60 + currentMin;

    let nextAarti = "Next: Bhasma Aarti (04:00 AM)";
    
    if (totalMins >= 240 && totalMins <= 360) {
      nextAarti = "LIVE NOW: Bhasma Aarti (04:00 AM - 06:00 AM)";
    } else if (totalMins > 360 && totalMins <= 450) {
      nextAarti = "LIVE NOW: Morning Aarti (07:00 AM - 07:30 AM)";
    } else if (totalMins > 450 && totalMins <= 675) {
      nextAarti = "LIVE NOW: Bhog Aarti (10:00 AM - 11:15 AM)";
    } else if (totalMins > 675 && totalMins < 1140) {
      nextAarti = "Next: Sandhya Aarti (07:00 PM)";
    } else if (totalMins >= 1140 && totalMins <= 1185) {
      nextAarti = "LIVE NOW: Sandhya Aarti (07:00 PM - 07:45 PM)";
    } else if (totalMins > 1185 && totalMins < 1350) {
      nextAarti = "Next: Shayan Aarti (10:30 PM)";
    } else if (totalMins >= 1350 && totalMins <= 1380) {
      nextAarti = "LIVE NOW: Shayan Aarti (10:30 PM - 11:00 PM)";
    } else {
      nextAarti = "Next: Bhasma Aarti (Tomorrow 04:00 AM)";
    }

    if (mahakalAartiEl) {
      mahakalAartiEl.textContent = `Mahakal Ujjain: ${nextAarti}`;
    }
  }

  // Run immediately and update every second
  updateAstroWidgets();
  setInterval(updateAstroWidgets, 1000);

  // ==========================================
  // MOBILE MENU TOGGLE
  // ==========================================
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('mobile-open');
      menuToggle.classList.toggle('active');
    });
  }

  // --- Navbar & Astro Bar Scroll State ---
  const navbar = document.querySelector('.navbar');
  const astroBar = document.querySelector('.astro-status-bar');
  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    
    if (navbar && astroBar) {
      if (currentScrollY > 40) {
        // Scrolling down: hide astro status bar & slide navbar up to top: 0
        astroBar.classList.add('hidden-scroll');
        navbar.classList.add('scrolled-up');
        navbar.classList.add('scrolled');
      } else {
        // At the very top: restore layout
        astroBar.classList.remove('hidden-scroll');
        navbar.classList.remove('scrolled-up');
        navbar.classList.remove('scrolled');
      }
    }
    lastScrollY = currentScrollY;
  });

  // ==========================================
  // GALLERY FILTER LOGIC
  // ==========================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const showcaseCards = document.querySelectorAll('.showcase-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterVal = btn.getAttribute('data-filter');

      showcaseCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterVal === 'all' || category === filterVal) {
          card.classList.remove('hidden');
          card.style.animation = 'fadeIn 0.5s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // ==========================================
  // EDUCATION PORTAL TABS
  // ==========================================
  const eduBtns = document.querySelectorAll('.edu-tab-btn');
  const eduContents = document.querySelectorAll('.edu-tab-content');

  eduBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      eduBtns.forEach(b => b.classList.remove('active'));
      eduContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.getAttribute('data-tab');
      document.getElementById(targetId).classList.add('active');
    });
  });

  // ==========================================
  // PLANNER TOOL TABS SWITCHER
  // ==========================================
  const plannerBtns = document.querySelectorAll('.planner-btn');
  const plannerBoxes = document.querySelectorAll('.planner-box');

  plannerBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      plannerBtns.forEach(b => b.classList.remove('active'));
      plannerBoxes.forEach(box => box.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.getAttribute('data-planner');
      document.getElementById(targetId).classList.add('active');
    });
  });

  // ==========================================
  // G+2 HOUSE DESIGN LAYER CONTROLS
  // ==========================================
  const toggleAirflow = document.getElementById('toggle-airflow');
  const toggleLight = document.getElementById('toggle-light');
  const toggleStructure = document.getElementById('toggle-structure');

  if (toggleAirflow) {
    toggleAirflow.addEventListener('click', () => {
      toggleAirflow.classList.toggle('active');
      document.querySelectorAll('.airflow-layer').forEach(layer => {
        layer.classList.toggle('hidden');
      });
    });
  }

  if (toggleLight) {
    toggleLight.addEventListener('click', () => {
      toggleLight.classList.toggle('active');
      document.querySelectorAll('.light-layer').forEach(layer => {
        layer.classList.toggle('hidden');
      });
    });
  }

  if (toggleStructure) {
    toggleStructure.addEventListener('click', () => {
      toggleStructure.classList.toggle('active');
      document.querySelectorAll('.structure-layer').forEach(layer => {
        layer.classList.toggle('hidden');
      });
    });
  }

  // ==========================================
  // TOOL 1: TURNKEY COST ESTIMATOR
  // ==========================================
  const calcForm = document.getElementById('calc-form');
  const resultPanel = document.getElementById('estimator-result');
  const totalVal = document.getElementById('res-total');
  const steelVal = document.getElementById('res-steel');
  const bricksVal = document.getElementById('res-bricks');
  const finishingVal = document.getElementById('res-finishing');
  const laborVal = document.getElementById('res-labor');

  if (calcForm) {
    calcForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const plotArea = parseFloat(document.getElementById('plot-area').value);
      const floors = parseInt(document.getElementById('floors').value);
      const quality = document.getElementById('quality').value;
      const soilType = document.getElementById('soil-type').value;

      let baseRate = 1550;
      if (quality === 'premium') baseRate = 1950;
      else if (quality === 'luxury') baseRate = 2300;

      let floorMultiplier = 1.0;
      if (floors === 2) floorMultiplier = 1.85; // G+1
      else if (floors === 3) floorMultiplier = 2.7; // G+2

      let soilMultiplier = 1.0;
      if (soilType === 'black-cotton') soilMultiplier = 1.12;
      else if (soilType === 'rocky') soilMultiplier = 1.05;

      const totalCost = plotArea * baseRate * floorMultiplier * soilMultiplier;

      const rccSteelCost = totalCost * 0.30;
      const brickworkPlasterCost = totalCost * 0.25;
      const finishingCost = totalCost * 0.25;
      const laborSupervisionCost = totalCost * 0.20;

      const formatter = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
      });

      totalVal.textContent = formatter.format(totalCost);
      steelVal.textContent = formatter.format(rccSteelCost);
      bricksVal.textContent = formatter.format(brickworkPlasterCost);
      finishingVal.textContent = formatter.format(finishingCost);
      laborVal.textContent = formatter.format(laborSupervisionCost);

      resultPanel.classList.remove('hidden');
    });
  }

  // ==========================================
  // TOOL 2: MATERIAL ESTIMATOR
  // ==========================================
  const materialForm = document.getElementById('material-form');
  const matResult = document.getElementById('material-result');
  const matCement = document.getElementById('mat-cement');
  const matSteel = document.getElementById('mat-steel');
  const matSand = document.getElementById('mat-sand');
  const matAggregate = document.getElementById('mat-aggregate');
  const matBricks = document.getElementById('mat-bricks');

  if (materialForm) {
    materialForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const area = parseFloat(document.getElementById('mat-area').value);

      const cement = Math.round(area * 0.4);
      const steel = (area * 0.003).toFixed(2);
      const sand = Math.round(area * 1.8 / 100); 
      const aggregate = Math.round(area * 1.35 / 100); 
      const bricks = Math.round(area * 12);

      matCement.textContent = `${cement} Bags`;
      matSteel.textContent = `${steel} Tonnes`;
      matSand.textContent = `${sand} Brass (cft)`;
      matAggregate.textContent = `${aggregate} Brass (cft)`;
      matBricks.textContent = `${bricks} Pcs`;

      matResult.classList.remove('hidden');
    });
  }

  // ==========================================
  // TOOL 3: LAND UNIT CONVERTER
  // ==========================================
  const convValue = document.getElementById('conv-value');
  const convUnit = document.getElementById('conv-unit');
  const convSqft = document.getElementById('conv-sqft');
  const convSqmtr = document.getElementById('conv-sqmtr');

  function performConversion() {
    const val = parseFloat(convValue.value);
    if (isNaN(val)) {
      convSqft.textContent = '0 sq.ft';
      convSqmtr.textContent = '0 sq.m';
      return;
    }
    const unit = convUnit.value;
    let sqft = 0;

    switch (unit) {
      case 'bigha':
        sqft = val * 27000;
        break;
      case 'biswa':
        sqft = val * 1350;
        break;
      case 'gaj':
        sqft = val * 9;
        break;
      case 'sqmtr':
        sqft = val * 10.7639;
        break;
    }

    const sqmtr = sqft / 10.7639;

    convSqft.textContent = `${Math.round(sqft).toLocaleString('en-IN')} sq.ft`;
    convSqmtr.textContent = `${Math.round(sqmtr).toLocaleString('en-IN')} sq.m`;
  }

  if (convValue && convUnit) {
    convValue.addEventListener('input', performConversion);
    convUnit.addEventListener('change', performConversion);
  }

  // ==========================================
  // TOOL 4: INTERACTIVE VASTU COMPASS ROTATOR
  // ==========================================
  const vastuRoom = document.getElementById('vastu-room');
  const vastuDir = document.getElementById('vastu-dir');
  const vastuVerdict = document.getElementById('vastu-verdict');
  const vastuRemedy = document.getElementById('vastu-remedy');
  const vastuBox = document.getElementById('vastu-status-box');
  const compassRing = document.getElementById('vastu-compass-ring');

  function checkVastu() {
    const room = vastuRoom.value;
    const dir = vastuDir.value;

    let verdict = '';
    let remedy = '';
    let statusColor = '#EAE8E2';
    let textColor = 'var(--text-charcoal)';
    let rotationAngle = 0;

    switch(dir) {
      case 'N':   rotationAngle = 0; break;
      case 'NE':  rotationAngle = -45; break;
      case 'SE':  rotationAngle = -135; break;
      case 'SW':  rotationAngle = -225; break;
      case 'NW':  rotationAngle = -315; break;
    }

    if (compassRing) {
      compassRing.style.transform = `rotate(${rotationAngle}deg)`;
    }

    if (room === 'kitchen') {
      if (dir === 'SE') {
        verdict = 'Excellent Vastu Alignment';
        remedy = 'Agni (Fire) corner is ideal for cooking space. Enhances household health.';
        statusColor = 'rgba(16, 185, 129, 0.1)';
        textColor = '#10b981';
      } else if (dir === 'NE') {
        verdict = 'AVOID ENTIRELY';
        remedy = 'Kitchen in North-East clashes with water element. Remediation: Place a copper sun symbol on the wall, avoid placing heavy storage cupboards here.';
        statusColor = 'rgba(239, 68, 68, 0.1)';
        textColor = '#ef4444';
      } else {
        verdict = 'Neutral Placement';
        remedy = 'Acceptable. Ensure cooking stove faces East.';
        statusColor = 'rgba(245, 158, 11, 0.1)';
        textColor = '#f59e0b';
      }
    } else if (room === 'bedroom') {
      if (dir === 'SW') {
        verdict = 'Excellent Vastu Alignment';
        remedy = 'Master bedroom in Nairutya (South-West) yields stability, authority, and prosperity for the master of the house.';
        statusColor = 'rgba(16, 185, 129, 0.1)';
        textColor = '#10b981';
      } else if (dir === 'NE') {
        verdict = 'AVOID ENTIRELY';
        remedy = 'Sleeping in North-East (Ishanya) corner disrupts sleep patterns due to high cosmic currents. Remediation: Move bed alignment toward South or West wall.';
        statusColor = 'rgba(239, 68, 68, 0.1)';
        textColor = '#ef4444';
      } else {
        verdict = 'Neutral Placement';
        remedy = 'Acceptable. Sleep with head pointing South.';
        statusColor = 'rgba(245, 158, 11, 0.1)';
        textColor = '#f59e0b';
      }
    } else if (room === 'pooja') {
      if (dir === 'NE') {
        verdict = 'Perfect Vastu Alignment';
        remedy = 'Ishanya (North-East) corner is the temple of the cosmos. Enhances positive energy flow.';
        statusColor = 'rgba(16, 185, 129, 0.1)';
        textColor = '#10b981';
      } else if (dir === 'SW') {
        verdict = 'AVOID ENTIRELY';
        remedy = 'SW Nairutya is ruled by ancestors/earth; placing a temple here causes family disharmony. Remediation: Shift pooja shelf to East/North wall instead.';
        statusColor = 'rgba(239, 68, 68, 0.1)';
        textColor = '#ef4444';
      } else {
        verdict = 'Neutral Placement';
        remedy = 'Acceptable. Ensure you face East while praying.';
        statusColor = 'rgba(245, 158, 11, 0.1)';
        textColor = '#f59e0b';
      }
    } else if (room === 'toilet') {
      if (dir === 'NW' || dir === 'W') {
        verdict = 'Good Vastu Alignment';
        remedy = 'North-West (Vayu) is perfect for drainage systems. Prevents retention of toxic energies.';
        statusColor = 'rgba(16, 185, 129, 0.1)';
        textColor = '#10b981';
      } else if (dir === 'NE' || dir === 'SE') {
        verdict = 'CRITICAL VASTU FAULT (AVOID)';
        remedy = 'Toilet in NE (Ishanya) destroys family prosperity and health. Remediation: Install a Vastu copper pyramid on the toilet outer door and keep a bowl of rock salt inside.';
        statusColor = 'rgba(239, 68, 68, 0.1)';
        textColor = '#ef4444';
      } else {
        verdict = 'Neutral Placement';
        remedy = 'Acceptable. Do not let toilet seats face East or West directly.';
        statusColor = 'rgba(245, 158, 11, 0.1)';
        textColor = '#f59e0b';
      }
    }

    vastuVerdict.textContent = verdict;
    vastuVerdict.style.color = textColor;
    vastuRemedy.textContent = remedy;
    vastuBox.style.backgroundColor = statusColor;
    vastuBox.style.borderColor = textColor;
  }

  if (vastuRoom && vastuDir) {
    vastuRoom.addEventListener('change', checkVastu);
    vastuDir.addEventListener('change', checkVastu);
    checkVastu();
  }

  // ==========================================
  // GATEWAY LOGIN & CRM PORTAL CONTROLS
  // ==========================================
  const loginTrigger = document.getElementById('admin-login-trigger');
  const loginModal = document.getElementById('login-modal');
  const closeLogin = document.getElementById('close-login-btn');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const dashboard = document.getElementById('admin-dashboard');
  const logoutBtn = document.getElementById('logout-btn');

  if (loginTrigger && loginModal) {
    loginTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      loginModal.classList.remove('hidden');
      playClickSound();
    });
  }

  if (closeLogin) {
    closeLogin.addEventListener('click', () => {
      loginModal.classList.add('hidden');
      loginError.style.display = 'none';
      playClickSound();
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('username').value.trim();
      const p = document.getElementById('password').value;

      // Validation check
      if (u === 'moni' && p === 'moni 987') {
        loginModal.classList.add('hidden');
        dashboard.classList.remove('hidden');
        loginError.style.display = 'none';
        loginForm.reset();
        playClickSound();
      } else {
        loginError.style.display = 'block';
        playClickSound();
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      dashboard.classList.add('hidden');
      playClickSound();
    });
  }

  // ==========================================
  // PHYSICS ENGINE 1: HERO CANVAS DECORATIVE WITH MOUSE WARP
  // ==========================================
  const heroCanvas = document.getElementById('structural-canvas');
  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    let width = heroCanvas.width = window.innerWidth;
    let height = heroCanvas.height = window.innerHeight;

    let canvasMouseX = -1000;
    let canvasMouseY = -1000;

    window.addEventListener('mousemove', (e) => {
      canvasMouseX = e.clientX;
      canvasMouseY = e.clientY;
    });

    window.addEventListener('resize', () => {
      width = heroCanvas.width = window.innerWidth;
      height = heroCanvas.height = window.innerHeight;
    });

    const particles = [];
    const maxParticles = 65;

    for (let i = 0; i < maxParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 1
      });
    }

    function animateHero() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(142, 140, 132, 0.4)';
      ctx.strokeStyle = 'rgba(142, 140, 132, 0.08)';
      ctx.lineWidth = 1;

      for (let i = 0; i < maxParticles; i++) {
        const p = particles[i];
        
        const dx = canvasMouseX - p.x;
        const dy = canvasMouseY - p.y;
        const distToMouse = Math.hypot(dx, dy);
        
        let ox = 0;
        let oy = 0;
        if (distToMouse < 180) {
          const force = (180 - distToMouse) * 0.05;
          ox = -(dx / distToMouse) * force;
          oy = -(dy / distToMouse) * force;
        }

        const renderX = p.x + ox;
        const renderY = p.y + oy;

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(renderX, renderY, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < maxParticles; j++) {
          const p2 = particles[j];
          const dx2 = canvasMouseX - p2.x;
          const dy2 = canvasMouseY - p2.y;
          const distToMouse2 = Math.hypot(dx2, dy2);
          
          let ox2 = 0;
          let oy2 = 0;
          if (distToMouse2 < 180) {
            const force2 = (180 - distToMouse2) * 0.05;
            ox2 = -(dx2 / distToMouse2) * force2;
            oy2 = -(dy2 / distToMouse2) * force2;
          }

          const renderX2 = p2.x + ox2;
          const renderY2 = p2.y + oy2;

          const dist = Math.hypot(renderX - renderX2, renderY - renderY2);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(renderX, renderY);
            ctx.lineTo(renderX2, renderY2);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(animateHero);
    }
    animateHero();
  }

  // ==========================================
  // PHYSICS ENGINE 2: INTERACTIVE TRUSS PHYSICS
  // ==========================================
  const gridCanvas = document.getElementById('interactive-grid-canvas');
  if (gridCanvas) {
    const ctx = gridCanvas.getContext('2d');
    let rect = gridCanvas.getBoundingClientRect();
    
    function resizeCanvas() {
      rect = gridCanvas.getBoundingClientRect();
      gridCanvas.width = rect.width;
      gridCanvas.height = rect.width * 0.75;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const gravity = 0.12;
    const damping = 0.96;
    const stiffness = 0.08;

    const nodes = [];
    const springs = [];

    function addNode(x, y, isStatic = false) {
      nodes.push({ x, y, px: x, py: y, vx: 0, vy: 0, isStatic, baseR: 8, targetR: 8, r: 8 });
      return nodes.length - 1;
    }

    function addSpring(n1, n2) {
      const dx = nodes[n1].x - nodes[n2].x;
      const dy = nodes[n1].y - nodes[n2].y;
      const restLen = Math.hypot(dx, dy);
      springs.push({ n1, n2, restLen });
    }

    const w = gridCanvas.width;
    const h = gridCanvas.height;

    const startX = w * 0.15;
    const endX = w * 0.85;
    const segment = (endX - startX) / 3;
    const bottomY = h * 0.75;
    const topY = h * 0.35;

    const b0 = addNode(startX, bottomY, true); 
    const b1 = addNode(startX + segment, bottomY);
    const b2 = addNode(startX + segment * 2, bottomY);
    const b3 = addNode(endX, bottomY, true); 

    const t0 = addNode(startX + segment * 0.5, topY);
    const t1 = addNode(startX + segment * 1.5, topY);
    const t2 = addNode(startX + segment * 2.5, topY);

    addSpring(b0, b1);
    addSpring(b1, b2);
    addSpring(b2, b3);
    addSpring(t0, t1);
    addSpring(t1, t2);
    addSpring(b0, t0);
    addSpring(b1, t0);
    addSpring(b1, t1);
    addSpring(b2, t1);
    addSpring(b2, t2);
    addSpring(b3, t2);

    let draggedNode = null;
    let mouse = { x: 0, y: 0 };

    function getMousePos(evt) {
      const clientRect = gridCanvas.getBoundingClientRect();
      return {
        x: (evt.clientX - clientRect.left) * (gridCanvas.width / clientRect.width),
        y: (evt.clientY - clientRect.top) * (gridCanvas.height / clientRect.height)
      };
    }

    gridCanvas.addEventListener('mousedown', (e) => {
      mouse = getMousePos(e);
      let closest = null;
      let minDist = 30;

      nodes.forEach((node, idx) => {
        const d = Math.hypot(node.x - mouse.x, node.y - mouse.y);
        if (d < minDist) {
          closest = idx;
          minDist = d;
        }
      });

      if (closest !== null && minDist < 35) {
        draggedNode = closest;
        nodes[draggedNode].targetR = 12;
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (draggedNode !== null) {
        mouse = getMousePos(e);
        nodes[draggedNode].x = mouse.x;
        nodes[draggedNode].y = mouse.y;
        nodes[draggedNode].vx = 0;
        nodes[draggedNode].vy = 0;
      }
    });

    window.addEventListener('mouseup', () => {
      if (draggedNode !== null) {
        nodes[draggedNode].targetR = 8;
        draggedNode = null;
      }
    });

    gridCanvas.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        mouse = getMousePos(touch);
        let closest = null;
        let minDist = 35;
        nodes.forEach((node, idx) => {
          const d = Math.hypot(node.x - mouse.x, node.y - mouse.y);
          if (d < minDist) {
            closest = idx;
            minDist = d;
          }
        });
        if (closest !== null) {
          draggedNode = closest;
          nodes[draggedNode].targetR = 12;
        }
      }
    });

    gridCanvas.addEventListener('touchmove', (e) => {
      if (draggedNode !== null && e.touches.length > 0) {
        e.preventDefault();
        const touch = e.touches[0];
        mouse = getMousePos(touch);
        nodes[draggedNode].x = mouse.x;
        nodes[draggedNode].y = mouse.y;
      }
    });

    gridCanvas.addEventListener('touchend', () => {
      if (draggedNode !== null) {
        nodes[draggedNode].targetR = 8;
        draggedNode = null;
      }
    });

    function updatePhysics() {
      springs.forEach(spring => {
        const n1 = nodes[spring.n1];
        const n2 = nodes[spring.n2];

        const dx = n2.x - n1.x;
        const dy = n2.y - n1.y;
        const currentLen = Math.hypot(dx, dy);

        if (currentLen === 0) return;

        const delta = currentLen - spring.restLen;
        const force = delta * stiffness;

        const fx = (dx / currentLen) * force;
        const fy = (dy / currentLen) * force;

        if (!n1.isStatic && spring.n1 !== draggedNode) {
          n1.vx += fx;
          n1.vy += fy;
        }
        if (!n2.isStatic && spring.n2 !== draggedNode) {
          n2.vx -= fx;
          n2.vy -= fy;
        }
      });

      nodes.forEach((node, idx) => {
        if (node.isStatic || idx === draggedNode) return;

        node.vy += gravity;
        node.vx *= damping;
        node.vy *= damping;

        node.x += node.vx;
        node.y += node.vy;

        if (node.y > h * 0.85) {
          node.y = h * 0.85;
          node.vy = 0;
        }
      });
    }

    function renderPhysics() {
      ctx.clearRect(0, 0, gridCanvas.width, gridCanvas.height);

      ctx.strokeStyle = '#EAE8E2';
      ctx.lineWidth = 1;
      const spacing = 40;
      for (let x = 0; x < gridCanvas.width; x += spacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, gridCanvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < gridCanvas.height; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(gridCanvas.width, y);
        ctx.stroke();
      }

      ctx.fillStyle = '#8E8C84';
      ctx.beginPath();
      ctx.moveTo(startX - 15, bottomY);
      ctx.lineTo(startX + 15, bottomY);
      ctx.lineTo(startX, bottomY - 15);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(endX - 15, bottomY);
      ctx.lineTo(endX + 15, bottomY);
      ctx.lineTo(endX, bottomY - 15);
      ctx.closePath();
      ctx.fill();

      springs.forEach(spring => {
        const n1 = nodes[spring.n1];
        const n2 = nodes[spring.n2];
        const currentLen = Math.hypot(n2.x - n1.x, n2.y - n1.y);
        const difference = currentLen - spring.restLen;

        let strokeColor = '#8E8C84';
        if (difference > 1) {
          const tensionFactor = Math.min(difference * 5, 255);
          strokeColor = `rgb(${142 + tensionFactor}, ${140 - tensionFactor * 0.5}, ${132 - tensionFactor * 0.5})`;
        } else if (difference < -1) {
          const compFactor = Math.min(Math.abs(difference) * 5, 255);
          strokeColor = `rgb(${142 - compFactor * 0.5}, ${140 - compFactor * 0.5}, ${132 + compFactor})`;
        }

        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 3 + Math.min(Math.abs(difference) * 0.2, 5);
        ctx.beginPath();
        ctx.moveTo(n1.x, n1.y);
        ctx.lineTo(n2.x, n2.y);
        ctx.stroke();
      });

      nodes.forEach(node => {
        node.r += (node.targetR - node.r) * 0.2;

        ctx.fillStyle = node.isStatic ? '#1C1C1C' : '#8E8C84';
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r * 0.4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function loop() {
      updatePhysics();
      renderPhysics();
      requestAnimationFrame(loop);
    }
    loop();
  }

  // --- Scroll Animation Observer Fallback ---
  if (!CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
    const fallbackObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          entry.target.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
        }
      });
    }, { threshold: 0.1 });

    const animatedElements = document.querySelectorAll(
      '.philosophy-text, .sticky-header, .physics-info, .canvas-interactive-wrapper, .param-card, .estimator-box, .showcase-card, .contact-form-box'
    );
    animatedElements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      fallbackObserver.observe(el);
    });
  }
});
