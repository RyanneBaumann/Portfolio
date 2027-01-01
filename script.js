
// ========================================
// ENABLE JAVASCRIPT
// ========================================

document.documentElement.classList.add('js');


// ========================================
// SCROLL REVEAL ANIMATION
// ========================================

const observer = new IntersectionObserver(entries => {

    entries.forEach(e => {

        if (e.isIntersecting) {

            e.target.classList.add('visible');
            observer.unobserve(e.target);

        }

    });

}, {
    threshold: .12
});

document.querySelectorAll('.reveal').forEach(e => {
    observer.observe(e);
});



// ========================================
// SMOOTH CAROUSEL NAVIGATION
// ========================================

document.querySelectorAll('.carousel').forEach(carousel => {

    const track = carousel.querySelector('.track');
    const arrows = carousel.querySelectorAll('.arrow');

    let animationFrame;

    function smoothScroll(distance) {

        cancelAnimationFrame(animationFrame);

        const start = track.scrollLeft;

        const target = Math.max(
            0,
            Math.min(
                start + distance,
                track.scrollWidth - track.clientWidth
            )
        );

        const duration = 800;
        const startTime = performance.now();

        function animate(currentTime) {

            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease in and out
            const ease = progress < 0.5
                ? 4 * progress ** 3
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;

            track.scrollLeft = start + (target - start) * ease;

            if (progress < 1) {
                animationFrame = requestAnimationFrame(animate);
            }

        }

        animationFrame = requestAnimationFrame(animate);

    }

    arrows.forEach(arrow => {

        arrow.addEventListener('click', () => {

            const direction = Number(arrow.dataset.dir);
            const distance = track.clientWidth * 0.6;

            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                track.scrollLeft += direction * distance;
                return;
            }

            smoothScroll(direction * distance);

        });

    });

});




// ========================================
// CV DOWNLOAD
// ========================================

document.querySelector('#cv')?.addEventListener('click', async e => {

    e.preventDefault();

    try {

        const r = await fetch('cv.pdf', {
            method: 'HEAD'
        });

        if (!r.ok) throw Error();

        location.href = 'cv.pdf';

    } catch {

        alert('Add your CV as cv.pdf to enable this link.');

    }

});





// ========================================
// SMOOTH NAVIGATION SCROLL
// ========================================

document.querySelectorAll('header a[href^="#"]').forEach(link => {

    link.addEventListener('click', event => {

        const target = document.querySelector(
            link.getAttribute('href')
        );

        if (!target) return;

        event.preventDefault();

        const start = window.scrollY;
        const targetPosition = target.getBoundingClientRect().top + start;
        const distance = targetPosition - start;

        const duration = 1200;
        const startTime = performance.now();

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            window.scrollTo({
                top: targetPosition,
                behavior: 'instant'
            });
            return;
        }

        function animate(currentTime) {

            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease in and out

            const ease = progress < 0.5
                ? 4 * progress ** 3
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;

            window.scrollTo({
                top: start + distance * ease,
                behavior: 'instant'
            });

            if (progress < 1) {
                requestAnimationFrame(animate);
            }

        }

        requestAnimationFrame(animate);

    });

});




// ========================================
// PROJECT HOVER & LIGHTBOX
// ========================================

const projectLightbox =
    document.querySelector('#project-lightbox');

const projectMedia =
    document.querySelector('#project-media');


if (projectLightbox && projectMedia) {

    document.querySelectorAll('.media-tile').forEach(tile => {

        // Get project information

        const title =
            tile.dataset.title ||
            tile.querySelector('.media-preview')?.textContent.trim() ||
            'Project';

        const category = tile.dataset.category || '';


        // Create hover overlay

        const overlay = document.createElement('div');

        overlay.className = 'project-overlay';


        // Project title

        const overlayTitle = document.createElement('h3');

        overlayTitle.textContent = title;


        // Project category

        const overlayCategory = document.createElement('p');

        overlayCategory.textContent = category;


        // View project button appearance

        const viewButton = document.createElement('span');

        viewButton.className = 'view-project';
        viewButton.textContent = 'View project';


        // Add elements to overlay

        overlay.append(
            overlayTitle,
            overlayCategory,
            viewButton
        );

        tile.appendChild(overlay);


        // Open project

        tile.addEventListener('click', event => {

            const extension = new URL(tile.href)
                .pathname
                .split('.')
                .pop()
                .toLowerCase();

            let media;


            // PDF files

            if (extension === 'pdf') {

                media = document.createElement('iframe');

                media.title = title;

            }


            // Video files

            else if (['mp4', 'webm', 'mov'].includes(extension)) {

                media = document.createElement('video');

                media.controls = true;
                media.playsInline = true;

            }


            // Image files

            else if ([
                'jpg',
                'jpeg',
                'png',
                'webp',
                'svg',
                'gif',
                'avif'
            ].includes(extension)) {

                media = document.createElement('img');

                media.alt = title;

            }


            // Unsupported file types

            else {
                return;
            }


            event.preventDefault();


            // Load media

            media.src = tile.href;

            projectMedia.replaceChildren(media);


            // Fill project information

            document.querySelector('#project-title')
                .textContent = title;

            document.querySelector('#project-category')
                .textContent = category;


            const details = {
                location: tile.dataset.location,
                year: tile.dataset.year,
                software: tile.dataset.software,
                description: tile.dataset.description
            };


            Object.entries(details).forEach(([key, value]) => {

                const field =
                    document.querySelector(`#project-${key}`);

                field.textContent = value || '';

                field.closest('.project-detail').hidden =
                    !value;

            });


            // Open lightbox

            projectLightbox.showModal();

            projectLightbox
                .querySelector('.project-info')
                .scrollTop = 0;

            projectLightbox
                .querySelector('.project-layout')
                .scrollTop = 0;


            // Play video automatically

            if (media.tagName === 'VIDEO') {

                media.play().catch(() => {});

            }

        });

    });


    // Close button

    projectLightbox.querySelector('.project-close')
        .addEventListener('click', () => {

            projectLightbox.close();

        });


    // Close when clicking outside

    projectLightbox.addEventListener('click', event => {

        if (event.target === projectLightbox) {

            projectLightbox.close();

        }

    });


    // Unload media when closing

    projectLightbox.addEventListener('close', () => {

        const video = projectMedia.querySelector('video');

        if (video) {

            video.pause();
            video.removeAttribute('src');
            video.load();

        }

        projectMedia.replaceChildren();

    });

}




/* ========================================
   PHOTOGRAPHY COLUMN LAYOUT
======================================== */

const photoGrid = document.querySelector('.photo-grid');

if (photoGrid) {

    const photos = Array.from(
        photoGrid.querySelectorAll('.media-tile')
    );

    const photoOrder = [

        // Low-Key Photography
        "01_Low-Key.jpg",
        "02_Low-Key.jpg",
        "03_Low-Key.jpg",

        // Webshop Photography
        "01_Webshop.jpg",
        "02_Webshop.jpg",
        "03_Webshop.jpg",

        // Individual Photographs
        "Product-Photography.jpg",
        "Double-Exposure.jpg",
        "Rail.JPG",

        // Music Photography
        "01_Music_Photogrphay.png",
        "02_Music_Photogrphay.png",
        "03_Music_Photogrphay.png",
        "04_Music_Photogrphay.png",
        "05_Music_Photogrphay.png",
        "06_Music_Photogrphay.png",
        "07_Music_Photogrphay.png",
        "08_Music_Photogrphay.png",
        "09_Music_Photogrphay.png",
        "10_Music_Photogrphay.png",
        "11_Music_Photogrphay.png",
        "12_Music_Photogrphay.png",
        "13_Music_Photogrphay.png",
        "14_Music_Photogrphay.png",
        "15_Music_Photogrphay.png"

    ];

    function getPhotoPosition(photo) {

        const filename = decodeURIComponent(
            photo.getAttribute('href').split('/').pop()
        );

        const position = photoOrder.indexOf(filename);

        return position === -1
            ? Infinity
            : position;

    }

    photos.sort((a, b) =>
        getPhotoPosition(a) - getPhotoPosition(b)
    );

    let currentColumnCount = 0;

    function arrangePhotos() {

        let columnCount = 3;

        if (window.innerWidth <= 500) {
            columnCount = 1;
        } else if (window.innerWidth <= 900) {
            columnCount = 2;
        }

        if (columnCount === currentColumnCount) return;

        currentColumnCount = columnCount;

        photoGrid.replaceChildren();

        const columns = [];

        for (let i = 0; i < columnCount; i++) {

            const column = document.createElement('div');

            column.className = 'photo-column';

            columns.push(column);

            photoGrid.appendChild(column);

        }

        photos.forEach((photo, index) => {

            const columnIndex = index % columnCount;

            columns[columnIndex].appendChild(photo);

        });

    }

    arrangePhotos();

    window.addEventListener('resize', arrangePhotos);

}