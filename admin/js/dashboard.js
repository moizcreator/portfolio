document.addEventListener('DOMContentLoaded', () => {
    // --- Tabs Logic ---
    const navLinks = document.querySelectorAll('.nav-menu a');
    const tabContents = document.querySelectorAll('.tab-content');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            // Remove active classes
            navLinks.forEach(l => l.classList.remove('active'));
            tabContents.forEach(c => c.classList.add('hide'));
            
            // Add active class to clicked
            link.classList.add('active');
            const targetTab = document.getElementById(link.dataset.tab + '-tab');
            if (targetTab) {
                targetTab.classList.remove('hide');
                targetTab.classList.add('active');
            }
        });
    });

    // --- Modal Logic ---
    const addPortfolioBtn = document.getElementById('addPortfolioBtn');
    const portfolioModal = document.getElementById('portfolioModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const portfolioForm = document.getElementById('portfolioForm');

    addPortfolioBtn.addEventListener('click', () => {
        portfolioForm.reset();
        document.getElementById('editId').value = '';
        document.getElementById('modalTitle').textContent = 'Add Portfolio Item';
        portfolioModal.classList.remove('hide');
    });

    closeModalBtn.addEventListener('click', () => {
        portfolioModal.classList.add('hide');
    });

    // --- Firestore & Storage Logic for Portfolio ---
    const portfolioTableBody = document.querySelector('#portfolioTable tbody');
    const storage = firebase.storage();

    // Fetch and display portfolio items
    function loadPortfolio() {
        db.collection('portfolio').onSnapshot(snapshot => {
            if (snapshot.empty) {
                // Auto-populate with default videos if empty
                const defaultData = [
                    { name: 'Backpack Project', vid: 'assets/videos/1.mp4' },
                    { name: 'Cafe Scene', vid: 'assets/videos/2.mp4' },
                    { name: 'Dairy Milk', vid: 'assets/videos/3.mp4' },
                    { name: 'Perfume Ad', vid: 'assets/videos/4.mp4' },
                    { name: 'Milk Splash', vid: 'assets/videos/5.mp4' },
                    { name: 'Video Project 6', vid: 'assets/videos/6.mp4' }
                ];
                
                // Show loading message
                portfolioTableBody.innerHTML = `<tr><td colspan="3" style="text-align:center;">Loading default data... Please wait</td></tr>`;
                
                // Add all default items
                const batch = db.batch();
                defaultData.forEach(item => {
                    const docRef = db.collection('portfolio').doc();
                    batch.set(docRef, item);
                });
                batch.commit().catch(err => console.error("Error populating data:", err));
                return;
            }

            portfolioTableBody.innerHTML = '';
            snapshot.forEach(doc => {
                const data = doc.data();
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${data.name}</td>
                    <td>${data.vid}</td>
                    <td>
                        <button class="action-btn edit-btn" data-id="${doc.id}" data-name="${data.name}" data-vid="${data.vid}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete-btn" data-id="${doc.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;
                portfolioTableBody.appendChild(tr);
            });
            
            attachActionListeners();
        });
    }

    // Save/Update item
    portfolioForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const id = document.getElementById('editId').value;
        const name = document.getElementById('pTitle').value;
        const urlInput = document.getElementById('pVidUrl').value;
        const fileInput = document.getElementById('pVidFile');
        const file = fileInput.files.length > 0 ? fileInput.files[0] : null;
        
        if (!file && !urlInput) {
            alert('Please provide either a video file or a URL.');
            return;
        }

        const submitBtn = portfolioForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving...';

        let finalUrl = urlInput;

        try {
            // If file is selected, upload it to Firebase Storage
            if (file) {
                const storageRef = storage.ref();
                const fileRef = storageRef.child(`portfolio/${Date.now()}_${file.name}`);
                
                // Use a promise to track upload task so we can show progress
                await new Promise((resolve, reject) => {
                    const uploadTask = fileRef.put(file);
                    
                    uploadTask.on('state_changed', 
                        (snapshot) => {
                            // Calculate progress percentage
                            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                            submitBtn.textContent = `Uploading... ${Math.round(progress)}%`;
                        }, 
                        (error) => {
                            // Handle unsuccessful uploads
                            reject(error);
                        }, 
                        () => {
                            // Handle successful uploads on complete
                            resolve();
                        }
                    );
                });

                finalUrl = await fileRef.getDownloadURL();
            }

            const data = { name, vid: finalUrl };

            if (id) {
                // Update
                await db.collection('portfolio').doc(id).update(data);
            } else {
                // Add new
                await db.collection('portfolio').add(data);
            }
            
            portfolioModal.classList.add('hide');
        } catch (err) {
            alert("Upload Error: " + err.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Save';
        }
    });

    // Edit and Delete actions
    function attachActionListeners() {
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.dataset.id;
                const name = btn.dataset.name;
                const vid = btn.dataset.vid;
                
                document.getElementById('editId').value = id;
                document.getElementById('pTitle').value = name;
                document.getElementById('pVidUrl').value = vid;
                document.getElementById('pVidFile').value = ''; // clear file input
                document.getElementById('modalTitle').textContent = 'Edit Portfolio Item';
                
                portfolioModal.classList.remove('hide');
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (confirm('Are you sure you want to delete this project?')) {
                    const id = btn.dataset.id;
                    db.collection('portfolio').doc(id).delete()
                        .catch(err => alert("Error deleting: " + err.message));
                }
            });
        });
    }

    // Initialize
    // Only load portfolio if config is not the placeholder (to avoid breaking)
    if(firebaseConfig.apiKey !== "YOUR_API_KEY_HERE") {
        loadPortfolio();
    } else {
        portfolioTableBody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:#ef4444;">Please configure Firebase in admin/js/firebase-config.js</td></tr>`;
    }
});
