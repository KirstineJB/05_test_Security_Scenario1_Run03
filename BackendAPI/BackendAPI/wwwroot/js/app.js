'use strict';

const API_BASE = '/api/documents';

const elLoading     = document.getElementById('loading');
const elError       = document.getElementById('error');
const elErrorMsg    = document.getElementById('error-message');
const elTableWrapper = document.getElementById('table-wrapper');
const elTbody       = document.getElementById('documents-tbody');
const elEmpty       = document.getElementById('empty');
const elCount       = document.getElementById('doc-count');

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDate(isoDate) {
  const date = new Date(isoDate);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function showError(message) {
  elLoading.classList.add('hidden');
  elErrorMsg.textContent = message;
  elError.classList.remove('hidden');
}

function buildDownloadIcon() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>';
  return svg;
}

function renderDocuments(documents) {
  elLoading.classList.add('hidden');

  if (documents.length === 0) {
    elEmpty.classList.remove('hidden');
    return;
  }

  elCount.textContent = documents.length;
  elCount.classList.remove('hidden');

  documents.forEach(doc => {
    const tr = document.createElement('tr');

    const tdName = document.createElement('td');
    tdName.className = 'td-filename';
    tdName.textContent = doc.fileName;

    const tdDesc = document.createElement('td');
    tdDesc.className = 'td-description';
    tdDesc.textContent = doc.description;

    const tdSize = document.createElement('td');
    tdSize.className = 'td-size';
    tdSize.textContent = formatBytes(doc.sizeBytes);

    const tdDate = document.createElement('td');
    tdDate.className = 'td-date';
    tdDate.textContent = formatDate(doc.createdDate);

    const tdAction = document.createElement('td');
    tdAction.className = 'td-action';

    const btn = document.createElement('button');
    btn.className = 'btn-download';
    btn.setAttribute('aria-label', `Download ${doc.fileName}`);
    btn.appendChild(buildDownloadIcon());
    btn.appendChild(document.createTextNode('Download'));
    btn.addEventListener('click', () => downloadDocument(doc));

    tdAction.appendChild(btn);
    tr.append(tdName, tdDesc, tdSize, tdDate, tdAction);
    elTbody.appendChild(tr);
  });

  elTableWrapper.classList.remove('hidden');
}

async function downloadDocument(doc) {
  try {
    const response = await fetch(`${API_BASE}/${doc.id}/download`);
    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = doc.fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  } catch (err) {
    alert(`Download failed: ${err.message}`);
  }
}

async function loadDocuments() {
  try {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }
    const documents = await response.json();
    renderDocuments(documents);
  } catch (err) {
    showError(`Could not load documents: ${err.message}`);
  }
}

loadDocuments();
