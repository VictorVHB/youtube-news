document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('playlistId');
    const btn = document.getElementById('runBtn');

    // Carrega o último ID salvo
    chrome.storage.local.get(['savedPlaylistId'], (result) => {
        if (result.savedPlaylistId) input.value = result.savedPlaylistId;
    });

    // Salva o ID enquanto digita
    input.addEventListener('input', () => {
        chrome.storage.local.set({ savedPlaylistId: input.value.trim() });
    });

    // Inicia o processo
    btn.addEventListener('click', () => {
        const currentId = input.value.trim();
        if (!currentId) {
            alert("Por favor, insira o ID da playlist.");
            return;
        }

        // Avisa o background para começar a trabalhar e fecha o popup
        chrome.runtime.sendMessage({ action: "startSaving", playlistId: currentId });
        window.close();
    });
});