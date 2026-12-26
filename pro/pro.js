function toggleTheme() {
    const body = document.body;
    const icon = document.getElementById('theme-icon');
    if (body.getAttribute('data-theme') === 'dark') {
        body.removeAttribute('data-theme');
        icon.innerHTML = '<path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/>';
    } else {
        body.setAttribute('data-theme', 'dark');
        icon.innerHTML = '<path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.42l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.42L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.42l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.42l-1.06-1.06zm1.06-12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.42s1.03.39 1.41 0l1.06-1.06c.39-.38.39-1.02 0-1.42zM5.99 16.95l-1.06 1.06c-.39.39-.39 1.03 0 1.42s1.03.39 1.41 0l1.06-1.06c.39-.39.39-1.03 0-1.42z"/>';
    }
}

function renderProHub() {
    const workspace = document.getElementById('pro-workspace');
    if (!workspace) return;

    const user = window.Clerk && window.Clerk.user;

    if (!user) {
        workspace.innerHTML = `
            <div class="locked-box">
                <svg class="locked-icon" viewBox="0 0 24 24"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>
                <h2>Please make an account to access these PRO features</h2>
                <p>SahihFinder PRO is completely free for registered members. Sign in or create an account to unlock Cloud Hadith Bookmarks, Synced Tasbih Stats, and Hackathon API Keys.</p>
                <div class="btn-row">
                    <button class="primary-btn" onclick="window.Clerk.openSignUp()">Create Free Account</button>
                    <button class="secondary-btn" onclick="window.Clerk.openSignIn()">Sign In</button>
                </div>
            </div>
        `;
        return;
    }

    const meta = user.unsafeMetadata || {};
    const tasbih = meta.tasbih || { count: 0, rounds: 0, currentPhrase: 'SubhanAllah' };
    const bookmarks = Array.isArray(meta.bookmarks) ? meta.bookmarks : [];
    const hasApiKey = Boolean(meta.hackathonApiKey);
    const displayName = user.firstName || (user.primaryEmailAddress && user.primaryEmailAddress.emailAddress) || 'Member';

    workspace.innerHTML = `
        <div class="pro-card">
            <h2>Assalamu Alaykum, ${displayName}</h2>
            <p style="margin-top:0; opacity:0.85;">Your PRO membership is active and synced across all devices.</p>
            <div class="stats-grid">
                <div class="stat-tile">
                    <div class="stat-label">Saved Bookmarks</div>
                    <div class="stat-val">${bookmarks.length}</div>
                </div>
                <div class="stat-tile">
                    <div class="stat-label">Tasbih Rounds</div>
                    <div class="stat-val">${tasbih.rounds}</div>
                </div>
                <div class="stat-tile">
                    <div class="stat-label">Hackathon API</div>
                    <div class="stat-val">${hasApiKey ? 'Active' : 'Not Generated'}</div>
                </div>
            </div>
        </div>

        <div class="pro-card">
            <h2>Cloud Hadith Bookmarks</h2>
            <p style="margin-top:0; opacity:0.85;">Save verified Sunnah.com references directly to your account.</p>
            <div class="bookmark-form">
                <input type="text" id="bm-title" placeholder="Title (e.g. Sahih al-Bukhari 1)" />
                <input type="text" id="bm-url" placeholder="Sunnah.com link (e.g. https://sunnah.com)" />
                <button class="primary-btn" onclick="addBookmark()">Save</button>
            </div>
            <div class="bookmark-list" id="bookmark-list"></div>
        </div>
    `;

    renderBookmarkItems(bookmarks);
}

function renderBookmarkItems(bookmarks) {
    const list = document.getElementById('bookmark-list');
    if (!list) return;
    list.innerHTML = '';

    if (bookmarks.length === 0) {
        list.innerHTML = '<p style="opacity:0.7; margin:0;">No saved Hadith references yet.</p>';
        return;
    }

    bookmarks.forEach((bm, index) => {
        const row = document.createElement('div');
        row.className = 'bookmark-item';

        const link = document.createElement('a');
        link.href = bm.url;
        link.target = '_blank';
        link.textContent = bm.title;

        const delBtn = document.createElement('button');
        delBtn.className = 'remove-btn';
        delBtn.textContent = 'Remove';
        delBtn.onclick = () => removeBookmark(index);

        row.appendChild(link);
        row.appendChild(delBtn);
        list.appendChild(row);
    });
}

async function addBookmark() {
    const user = window.Clerk && window.Clerk.user;
    if (!user) return;

    const titleInput = document.getElementById('bm-title');
    const urlInput = document.getElementById('bm-url');
    const title = titleInput.value.trim();
    let url = urlInput.value.trim();

    if (!title || !url) return;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
    }

    const currentMeta = user.unsafeMetadata || {};
    const existing = Array.isArray(currentMeta.bookmarks) ? currentMeta.bookmarks : [];
    const updated = [...existing, { title, url }];

    await user.update({
        unsafeMetadata: {
            ...currentMeta,
            bookmarks: updated
        }
    });

    renderProHub();
}

async function removeBookmark(index) {
    const user = window.Clerk && window.Clerk.user;
    if (!user) return;

    const currentMeta = user.unsafeMetadata || {};
    const existing = Array.isArray(currentMeta.bookmarks) ? currentMeta.bookmarks : [];
    const updated = existing.filter((_, i) => i !== index);

    await user.update({
        unsafeMetadata: {
            ...currentMeta,
            bookmarks: updated
        }
    });

    renderProHub();
}

const waitForClerk = setInterval(() => {
    if (window.Clerk && window.Clerk.loaded) {
        clearInterval(waitForClerk);
        renderProHub();
        window.Clerk.addListener(() => renderProHub());
    }
}, 250);
