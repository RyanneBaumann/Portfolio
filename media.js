// Automatically generate a preview based on the linked file type.
let pdfLibrary;
function loadPDFLibrary() {
    return pdfLibrary ??= import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs').then(pdfjs => {
        pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
        return pdfjs;
    });
}

async function createPreview(tile) {
    const preview = tile.querySelector('.media-preview');
    const title =
    tile.dataset.title ||
    preview.textContent.trim();
    const url = tile.href;
    const ext = new URL(url).pathname.split('.').pop().toLowerCase();
    tile.setAttribute('aria-label', `View project: ${title}`);
    try {

    // Custom thumbnail
    if (tile.dataset.thumbnail) {

        const img = new Image();

        img.alt = title;
        img.src = tile.dataset.thumbnail;

        try {
            await img.decode();
            preview.replaceWith(img);
            return;
        } catch (error) {
            console.warn('Thumbnail unavailable:', img.src);
        }

    }

    // Automatic preview
    if (ext === 'pdf') {
            const pdfjs = await loadPDFLibrary();
            const pdf = await pdfjs.getDocument({ url }).promise;
            try {
                const page = await pdf.getPage(1);
                const base = page.getViewport({ scale: 1 });
                const viewport = page.getViewport({ scale: 700 / Math.max(base.width, base.height) });
                const canvas = document.createElement('canvas');
                canvas.width = Math.ceil(viewport.width);
                canvas.height = Math.ceil(viewport.height);
                await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
                preview.replaceWith(canvas);
            } finally { await pdf.destroy(); }
        } else if (['jpg','jpeg','png','webp','svg','gif','avif'].includes(ext)) {
            const img = new Image();
            img.alt = title;
            img.src = url;
            await img.decode();
            preview.replaceWith(img);
        } else if (['mp4','webm'].includes(ext)) {
            const video = document.createElement('video');
            video.muted = true;
            video.playsInline = true;
            video.preload = 'metadata';
            video.src = url;
            await new Promise((resolve, reject) => {
                video.addEventListener('loadeddata', resolve, { once: true });
                video.addEventListener('error', reject, { once: true });
                video.preload = 'auto';
            });
            preview.replaceWith(video);
        }
    } catch (error) {
        // Keep the link and placeholder if the preview cannot load.
        console.warn('Preview unavailable:', url, error);
    }
}

const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
        if (entry.isIntersecting) {
            observer.unobserve(entry.target);
            createPreview(entry.target);
        }
    }
}, { rootMargin: '200px' });

document.querySelectorAll('.media-tile').forEach(tile => {

    if (document.body.classList.contains('photography-page')) {

        createPreview(tile);

    } else {

        observer.observe(tile);

    }

});
