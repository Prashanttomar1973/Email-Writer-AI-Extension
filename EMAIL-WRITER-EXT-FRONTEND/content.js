console.log("Email Writer: Polished Version Active");

function getEmailContent() {
    const selectors = ['.h7', '.a3s', '.gmail_quote', '[role="presentation"]'];
    for (const selector of selectors) {
        const content = document.querySelector(selector);
        if (content) return content.innerText.trim();
    }
    return '';
}

function findComposeToolbar() {
    const selectors = ['.btC', '.aDh', '[role="toolbar"]', '.gU.Up'];
    for (const selector of selectors) {
        const toolbar = document.querySelector(selector);
        if (toolbar) return toolbar;
    }
    return null;
}

function createAIButton() {
    const button = document.createElement('div');
    button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3 ai-reply-button';
    button.style.marginRight = '8px';
    button.style.backgroundColor = '#4285f4';
    button.innerHTML = 'AI Reply';
    button.setAttribute('role', 'button');
    button.setAttribute('data-tooltip', 'Generate AI Reply');
    return button;
}

function cleanAIResponse(text) {
    return text
        .replace(/###\s?/g, '')
        .replace(/\*\*\*/g, '\n---\n')
        .replace(/\*\*/g, '')
        .replace(/Pro-tip:/gi, '\n💡 Pro-tip:')
        .trim();
}

function injectButton() {
    if (document.querySelector('.ai-reply-button')) return;

    const toolbar = findComposeToolbar();
    if (!toolbar) return;

    console.log("Toolbar found. Injecting AI Button.");
    const button = createAIButton();

    button.addEventListener('click', async () => {
        try {
            const originalText = button.innerText;
            button.innerText = 'Generating...';
            button.style.pointerEvents = 'none';
            button.style.opacity = '0.7';

            const emailContent = getEmailContent();

            const response = await fetch('http://localhost:8080/api/email/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    emailContent: emailContent,
                    tone: 'professional',
                })
            });

            if (!response.ok) throw new Error('API request Failed');

            const rawReply = await response.text();
            const polishedReply = cleanAIResponse(rawReply);

            const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');

            if (composeBox) {
                composeBox.focus();
                document.execCommand('insertText', false, polishedReply);
            }

        } catch (error) {
            console.error("AI Error:", error);
            alert("Error generating AI reply. Please try again.");
        } finally {
            button.innerText = 'AI Reply';
            
            button.style.pointerEvents = 'auto';
            button.style.opacity = '1';
        }
    });

    toolbar.insertBefore(button, toolbar.firstChild);
}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        const addedNodes = Array.from(mutation.addedNodes);
        const hasComposeElements = addedNodes.some(node =>
            node.nodeType === Node.ELEMENT_NODE &&
            (node.matches('.aDh, .btC, [role="dialog"]') ||
            node.querySelector('.aDh, .btC, [role="dialog"]'))
        );

        if (hasComposeElements) {
            setTimeout(injectButton, 1000);
    }
  }
});
observer.observe(document.body, { childList: true, subtree: true });