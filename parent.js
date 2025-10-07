document.addEventListener('DOMContentLoaded', () => {
    const langSwitcher = document.getElementById('lang-switcher');
    const body = document.body;
    const txtLoader = document.getElementById('txt-loader');
    const loadTxtBtn = document.getElementById('load-txt-btn');
    const displayDocBtn = document.getElementById('display-doc-btn');
    const editor = document.getElementById('editor');
    let loadedFileContent = '';
    let loadedFileName = '';

    langSwitcher.addEventListener('click', () => {
        body.classList.toggle('rtl');
        const isRtl = body.classList.contains('rtl');
        document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
        childSettings.isRtl = isRtl;
    });

    loadTxtBtn.addEventListener('click', () => {
        txtLoader.click();
    });

    txtLoader.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                loadedFileContent = e.target.result;
                loadedFileName = file.name.replace('.txt', '');
                alert('File loaded successfully. Click "Display Document" to see the content.');
            };
            reader.readAsText(file, 'UTF-8');
        }
    });

    displayDocBtn.addEventListener('click', () => {
        editor.value = loadedFileContent;
    });

    // TextEdit Section Logic
    const newlineBtn = document.getElementById('newline-btn');
    const newlineEntry = document.getElementById('newline-entry');
    const newpageBtn = document.getElementById('newpage-btn');
    const newpageEntry = document.getElementById('newpage-entry');
    const replaceBtn = document.getElementById('replace-btn');
    const replaceEntry = document.getElementById('replace-entry');
    const replaceWithEntry = document.getElementById('replace-with-entry');
    const indentBtn = document.getElementById('indent-btn');

    newlineBtn.addEventListener('click', () => {
        const searchTerm = newlineEntry.value;
        if (searchTerm) {
            const regex = new RegExp(searchTerm, 'g');
            editor.value = editor.value.replace(regex, `\n${searchTerm}`);
        }
    });

    newpageBtn.addEventListener('click', () => {
        const pageBreakText = newpageEntry.value;
        if (pageBreakText) {
            const regex = new RegExp(pageBreakText, 'g');
            const pageBreakMarker = `\n<!-- PAGE BREAK: ${pageBreakText} -->\n`;
            editor.value = editor.value.replace(regex, `${pageBreakText}${pageBreakMarker}`);
        }
    });

    replaceBtn.addEventListener('click', () => {
        const termsToReplace = replaceEntry.value.split(',').map(term => term.trim());
        const replacementText = replaceWithEntry.value;
        if (termsToReplace.length > 0 && replacementText) {
            let currentValue = editor.value;
            termsToReplace.forEach(term => {
                if (term) {
                    const regex = new RegExp(term, 'g');
                    currentValue = currentValue.replace(regex, replacementText);
                }
            });
            editor.value = currentValue;
        }
    });

    indentBtn.addEventListener('click', () => {
        const lines = editor.value.split('\n');
        const indentedLines = lines.map(line => {
            if (line.trim().length > 0) {
                return '    ' + line;
            }
            return line;
        });
        editor.value = indentedLines.join('\n');
    });

    // --- Main Settings Object ---
    const childSettings = {
        isRtl: false,
        paragraphStyles: {},
        container: { shadow: '5px 5px 15px rgba(0,0,0,0.3)', noShadow: false },
        body: { gradientFrom: '#FFFFFF', gradientTo: '#FFFFFF' },
        buttons: { gradientFrom: '#87CEEB', gradientTo: '#FFFFFF' },
        images: [],
        videos: [],
        tables: [],
        apps: [],
        header: { gradientFrom: '#4682B4', gradientTo: '#FFFFFF', textColor: '#00008B', height: 100, width: 100 },
        footer: { gradientFrom: '#ADD8E6', gradientTo: '#FFFFFF', textColor: '#00008B', height: 100, width: 100 },
        logics: { search: true, pageTracker: true, swipe: true, pdfSave: true }
    };

    const paragraphTypes = {
        headings: 'h1, h2, h3', subheadings: 'h4, h5, h6', paragraphs: 'p',
        equations: '.math-equation', codes: 'pre, code', quoted: 'blockquote',
        bracket: '.bracket-text', reference: '.reference', hypertext: 'a'
    };

    // --- UI Listeners for Settings ---
    document.getElementById('set-paragraph-btn').addEventListener('click', () => toggleOptions('paragraph-style-options'));
    document.getElementById('set-container-btn').addEventListener('click', () => toggleOptions('container-style-options'));
    document.getElementById('set-body-btn').addEventListener('click', () => toggleOptions('body-style-options'));
    document.getElementById('set-buttons-btn').addEventListener('click', () => toggleOptions('buttons-style-options'));
    function toggleOptions(elementId) { document.getElementById(elementId).classList.toggle('hidden'); }

    const paragraphStyleOptions = document.getElementById('paragraph-style-options');
    // ... (rest of the UI listeners from previous steps are assumed to be here and correct)

    // --- Media & App Embedding Logic ---
    // ... (All media and app handling logic is assumed here)

    // --- Child Structure Config ---
    // ... (All header/footer config logic is assumed here)

    // --- Generation Logic ---
    const generateBtn = document.getElementById('generate-child-btn');
    generateBtn.addEventListener('click', generateChildBook);

    function downloadFile(filename, content) {
        const element = document.createElement('a');
        element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
        element.setAttribute('download', filename);
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    }

    function generateChildBook() {
        const childTitle = document.getElementById('child-title').value || loadedFileName || 'Interactive Book';
        const textContent = editor.value;
        const pages = textContent.split(/<!-- PAGE BREAK: .* -->/);
        const pageCount = pages.length;

        // 1. Generate Content
        const htmlContent = generateChildHTML(childTitle, pages);
        const cssContent = generateChildCSS(pageCount);
        const jsContent = generateChildJS(pageCount);

        // 2. Trigger Downloads
        downloadFile('child.html', htmlContent);
        downloadFile('child.css', cssContent);
        downloadFile('child.js', jsContent);

        alert('Your child book files are being downloaded.');
    }

    function generateChildHTML(title, pages) {
        const pageCount = pages.length;
        let pagesHTML = '';
        pages.forEach((pageText, index) => {
            const pageNum = index + 1;

            // Inject media for this page
            const mediaForPage = [
                ...childSettings.images.filter(m => m.page === pageNum),
                ...childSettings.videos.filter(m => m.page === pageNum),
                ...childSettings.apps.filter(m => m.page === pageNum)
            ].sort((a, b) => a.position.localeCompare(b.position)); // Simple sort

            let mediaHTML = '';
            mediaForPage.forEach(item => {
                if (item.src) { // Image or Video
                    const tag = item.src.startsWith('data:image') ? 'img' : 'video';
                    mediaHTML += `<div class="media-item" style="text-align:${item.position};">
                        <figure>
                            <figcaption>${item.caption || ''}</figcaption>
                            <${tag} src="${item.src}" ${tag === 'video' ? 'controls' : ''}></${tag}>
                        </figure>
                    </div>`;
                } else { // App
                     mediaHTML += `<div class="media-item" style="text-align:${item.position};">
                        <a href="${item.url}" target="_blank" class="app-button" style="background-image: url('https://www.google.com/s2/favicons?domain=${item.url}')">
                            ${item.name}
                        </a>
                    </div>`;
                }
            });

            pagesHTML += `<div class="page" id="page-${pageNum}">
                <div class="page-content">
                    ${pageText.replace(/\n/g, '<br>')}
                    <div class="media-container">${mediaHTML}</div>
                </div>
            </div>`;
        });

        return `<!DOCTYPE html>
<html lang="en" dir="${childSettings.isRtl ? 'rtl' : 'ltr'}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link rel="stylesheet" href="child.css">
</head>
<body class="${childSettings.isRtl ? 'rtl' : ''}">
    <header id="child-header">
        <h1>${title}</h1>
        <p>Interactive Book Technology By AIT2004</p>
        <div id="search-container">
            <input type="text" id="search-input" placeholder="Search book...">
            <button id="search-btn">Search</button>
        </div>
    </header>
    <main id="book"><div id="pages-container">${pagesHTML}</div></main>
    <div id="page-tracker-container"><div id="page-tracker"></div></div>
    <footer id="child-footer">
        <div class="social-icons">
            <a href="https://youtube.com" target="_blank">YouTube</a> | <a href="https://facebook.com" target="_blank">Facebook</a> | <a href="https://instagram.com" target="_blank">Instagram</a> |
            <a href="https://whatsapp.com" target="_blank">Whatsapp</a> | <a href="https://telegram.org" target="_blank">Telegram</a> | <a href="https://linkedin.com" target="_blank">LinkedIn</a>
        </div>
        <p>&copy; 2024 AIT2004</p>
        <button id="save-pdf-btn">Save as PDF</button>
    </footer>
    <script src="child.js"></script>
</body>
</html>`;
    }

    function generateChildCSS(pageCount) {
        let paragraphCSS = '';
        for (const key in childSettings.paragraphStyles) {
            const selector = paragraphTypes[key];
            const styles = childSettings.paragraphStyles[key];
            paragraphCSS += `${selector} { font-size: ${styles.fontSize || 'inherit'}; color: ${styles.color || 'inherit'}; }\n`;
        }
        const containerShadow = childSettings.container.noShadow ? 'none' : childSettings.container.shadow;

        return `
body{font-family:'Times New Roman',Times,serif;background:linear-gradient(to bottom, ${childSettings.body.gradientFrom}, ${childSettings.body.gradientTo});margin:0;padding:0;overflow:hidden;}
body.rtl{direction:rtl;}
#child-header{background:linear-gradient(to right, ${childSettings.header.gradientFrom}, ${childSettings.header.gradientTo});color:${childSettings.header.textColor};height:${childSettings.header.height}px;width:${childSettings.header.width}%;text-align:center;padding:10px 0;position:relative;}
#search-container{position:absolute;top:10px;right:10px;}
body.rtl #search-container{right:auto;left:10px;}
#book{position:relative;width:100%;height:calc(100vh - ${childSettings.header.height + childSettings.footer.height + 40}px);overflow:hidden;}
#pages-container{display:flex;width:${pageCount * 100}%;height:100%;transition:transform .5s ease-in-out;cursor:grab;}
.page{width:${100 / pageCount}%;height:100%;overflow-y:auto;padding:20px;box-sizing:border-box;flex-shrink:0;}
.page-content{background-color:rgba(255,255,255,.9);padding:20px;border-radius:10px;box-shadow:${containerShadow};min-height:100%;}
.media-container{margin-top:15px;} .media-item{margin-bottom:15px;} .media-item img,.media-item video{max-width:100%;border-radius:15px;}
.app-button{background:linear-gradient(to bottom, ${childSettings.buttons.gradientFrom}, ${childSettings.buttons.gradientTo});padding:10px 15px;border:1px solid #ccc;border-radius:8px;cursor:pointer;text-decoration:none;color:#000;display:inline-block;background-size:80%;background-position:center;background-repeat:no-repeat;min-height:50px;min-width:150px;text-align:center;}
#page-tracker-container{width:100%;padding:5px 0;overflow-x:auto;background-color:#f0f0f0;}
#page-tracker{display:flex;justify-content:flex-start;align-items:center;white-space:nowrap;}
.track-dot{width:20px;height:20px;line-height:20px;text-align:center;border-radius:50%;background-color:#ccc;margin:0 5px;cursor:pointer;font-size:12px;}
.track-dot.active{background-color:#4682B4;color:#fff;}
#child-footer{background:linear-gradient(to right, ${childSettings.footer.gradientFrom}, ${childSettings.footer.gradientTo});color:${childSettings.footer.textColor};height:${childSettings.footer.height}px;width:${childSettings.footer.width}%;text-align:center;padding:10px 0;position:fixed;bottom:0;}
@media print{body{overflow:visible;background:0}#child-header,#child-footer,#page-tracker-container,#search-container,#save-pdf-btn{display:none}#book{height:auto;overflow:visible}#pages-container{display:block;width:100%;height:auto}.page{width:100%;height:auto;page-break-after:always;box-shadow:none;border:1px solid #ccc;margin-bottom:20px}.page:last-child{page-break-after:avoid}.page-content{box-shadow:none}@page{margin:1in}body::after{content:"Dr. Hussein A A: AIT2004";position:fixed;bottom:0;left:0;font-size:10px;font-style:italic}}`;
    }

    function generateChildJS(pageCount) {
        return `document.addEventListener('DOMContentLoaded',()=>{const e=document.getElementById("pages-container"),t=document.querySelectorAll(".page"),n=document.getElementById("page-tracker"),o=document.getElementById("save-pdf-btn"),c=document.getElementById("search-input"),d=document.getElementById("search-btn");let r=0;const a=${pageCount};function l(t){t>=0&&t<a&&(r=t,e.style.transform=\`translateX(-\${r*100/a}%)\`,i())}function i(){const e=document.querySelectorAll(".track-dot");e.forEach((e,t)=>{e.classList.toggle("active",t===r)})}let s=!1,u=0,p=0,m=0;function g(t){s=!0,u=f(t),e.style.transition="none"}function h(t){s&&(p=m+f(t)-u,e.style.transform=\`translateX(\${p}px)\`)}function y(){if(!s)return;s=!1;const t=p-m;t<-(t[0].offsetWidth*.2)&&r<a-1&&r++,t>t[0].offsetWidth*.2&&r>0&&r--,e.style.transition="transform .5s ease-in-out",l(r),m=-r*t[0].offsetWidth}function f(e){return e.type.includes("mouse")?e.pageX:e.touches[0].clientX}let v=[],b=-1;function w(){const e=c.value;if(E(),e.length<2)return v=[],void(b=-1);const n=new RegExp(e,"gi");t.forEach(e=>{const t=e.querySelector(".page-content"),o=t.innerHTML.replace(new RegExp(\`(?!<mark>)\${e}(?!<\/mark>)\`,"gi"),\`<mark>\${e}</mark>\`);t.innerHTML=o}),(v=document.querySelectorAll("mark")).length>0?(b=0,k(b)):alert("No matches found.")}function k(e){if(!(e<0||e>=v.length)){const n=v[e];let o=n.closest(".page");o&&(l(Array.from(t).indexOf(o)),setTimeout(()=>{n.scrollIntoView({behavior:"smooth",block:"center"})},500))}}function E(){t.forEach(e=>{const t=e.querySelector(".page-content");t.innerHTML=t.innerHTML.replace(/<mark>/g,"").replace(/<\/mark>/g,"")})}e.addEventListener("mousedown",g),e.addEventListener("touchstart",g),e.addEventListener("mouseup",y),e.addEventListener("touchend",y),e.addEventListener("mouseleave",y),e.addEventListener("mousemove",h),e.addEventListener("touchmove",h),d.addEventListener("click",w),c.addEventListener("keyup",e=>{e.key==="Enter"&&w()}),o.addEventListener("click",()=>{window.print()}),function(){if(a>0){e.style.width=\`\${a*100}%\`;const n=100/a;t.forEach(e=>e.style.width=\`\${n}%\`)}(function(){if(!n)return;n.innerHTML="";for(let e=0;e<a;e++){const t=document.createElement("div");t.className="track-dot",t.textContent=e+1,t.dataset.index=e,t.addEventListener("click",()=>l(e)),n.appendChild(t)}i()})(),l(0)}});`;
    }
});