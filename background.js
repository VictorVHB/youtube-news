chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "startSaving") {
        processTabs(request.playlistId);
    }
});

async function processTabs(playlistId) {
    try {
        // Busca todas as abas de vídeo do YouTube na janela atual
        const tabs = await chrome.tabs.query({ currentWindow: true, url: "*://*.youtube.com/watch*" });

        if (tabs.length === 0) return;

        // Extrai os IDs dos vídeos
        const videosToSave = tabs.map(tab => {
            const urlParams = new URLSearchParams(new URL(tab.url).search);
            return { tabId: tab.id, videoId: urlParams.get('v') };
        }).filter(v => v.videoId);

        if (videosToSave.length === 0) return;

        // Solicita o token OAuth
        const auth = await new Promise((resolve, reject) => {
            chrome.identity.getAuthToken({ interactive: true }, function (token) {
                if (chrome.runtime.lastError) reject(chrome.runtime.lastError);
                else resolve(token);
            });
        });

        // Loop para salvar e fechar cada aba
        for (const item of videosToSave) {
            await addToPlaylist(item.videoId, auth, playlistId);
            await chrome.tabs.remove(item.tabId);
        }

    } catch (error) {
        console.error("Erro na automação:", error);
    }
}

async function addToPlaylist(videoId, token, playlistId) {
    const url = 'https://www.googleapis.com/youtube/v3/playlistItems?part=snippet';
    const body = {
        snippet: {
            playlistId: playlistId,
            resourceId: { kind: 'youtube#video', videoId: videoId }
        }
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        throw new Error(`Falha no vídeo ${videoId}`);
    }
}