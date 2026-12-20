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

function updateCodeSample(key) {
    const displayKey = key || 'YOUR_API_KEY';
    document.getElementById('code-sample').textContent =
`fetch('https://sahihfinder.com', {
  headers: {
    'x-api-key': '${displayKey}'
  }
})
.then(res => res.json())
.then(data => console.log(data));`;
}

function renderDevPortal() {
    const gate = document.getElementById('auth-gate-area');
    if (!gate) return;
    const user = window.Clerk && window.Clerk.user;

    if (!user) {
        gate.innerHTML = '';

        const banner = document.createElement('div');
        banner.className = 'locked-banner';

        const heading = document.createElement('h3');
        heading.textContent = 'Account Required';

        const desc = document.createElement('p');
        desc.textContent = 'Sign in with your SahihFinder account to generate and store your personal Hackathon API key.';

        const btn = document.createElement('button');
        btn.className = 'primary-btn';
        btn.textContent = 'Sign In to Unlock API Key';
        btn.onclick = () => window.Clerk.openSignIn();

        banner.appendChild(heading);
        banner.appendChild(desc);
        banner.appendChild(btn);
        gate.appendChild(banner);

        updateCodeSample('');
        return;
    }

    const existingKey = (user.unsafeMetadata && user.unsafeMetadata.hackathonApiKey) || '';
    const builderName = user.firstName || (user.primaryEmailAddress && user.primaryEmailAddress.emailAddress) || 'Builder';

    gate.innerHTML = '';

    const intro = document.createElement('p');
    intro.innerHTML = 'Signed in as <strong>' + builderName + '</strong>. Your key is synced to your account:';

    const keyBox = document.createElement('div');
    keyBox.className = 'key-box';

    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'api-key-output';
    input.readOnly = true;
    input.value = existingKey;
    input.placeholder = 'Click Generate Key to create your hackathon key...';

    const genBtn = document.createElement('button');
    genBtn.className = 'primary-btn';
    genBtn.textContent = existingKey ? 'Regenerate Key' : 'Generate Key';
    genBtn.onclick = generateAndSaveKey;

    const copyBtn = document.createElement('button');
    copyBtn.className = 'primary-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.onclick = copyKey;

    keyBox.appendChild(input);
    keyBox.appendChild(genBtn);
    keyBox.appendChild(copyBtn);

    const status = document.createElement('p');
    status.className = 'status-note';
    status.id = 'key-status';
    status.textContent = existingKey ? 'Key loaded from your Clerk profile.' : '';

    gate.appendChild(intro);
    gate.appendChild(keyBox);
    gate.appendChild(status);

    updateCodeSample(existingKey);
}

async function generateAndSaveKey() {
    const user = window.Clerk && window.Clerk.user;
    if (!user) return;

    const statusElem = document.getElementById('key-status');
    statusElem.textContent = 'Generating and saving to your account...';

    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let randomPart = '';
    for (let i = 0; i < 24; i++) {
        randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const fullKey = 'sf_hack_' + randomPart;

    document.getElementById('api-key-output').value = fullKey;
    updateCodeSample(fullKey);

    try {
        await user.update({
            unsafeMetadata: {
                ...(user.unsafeMetadata || {}),
                hackathonApiKey: fullKey
            }
        });
        statusElem.textContent = 'Saved to your SahihFinder account.';
    } catch (err) {
        statusElem.textContent = 'Generated locally (cloud sync failed).';
    }
}

function copyKey() {
    const input = document.getElementById('api-key-output');
    if (!input || !input.value) return;
    navigator.clipboard.writeText(input.value);
    document.getElementById('key-status').textContent = 'Copied to clipboard.';
}

const waitForClerk = setInterval(() => {
    if (window.Clerk && window.Clerk.loaded) {
        clearInterval(waitForClerk);
        renderDevPortal();
        window.Clerk.addListener(() => renderDevPortal());
    }
}, 250);
