// Apply the user's choice: use map search and manual addresses without a national-address integration.
import {readFileSync,writeFileSync} from 'node:fs';
import {brotliDecompressSync,brotliCompressSync,constants} from 'node:zlib';
const routes=JSON.parse(readFileSync('content/routes.json'));
const file='content/pages/'+routes['addresses.php'];
let html=brotliDecompressSync(readFileSync(file)).toString();
const between=(start,end,replacement)=>{const a=html.indexOf(start);const b=html.indexOf(end,a);if(a<0||b<0)throw Error('Address presentation section missing');html=html.slice(0,a)+replacement+html.slice(b)};
between('    function reverseGeocode(lat,lng){','    function fallbackReverseGeocode(lat,lng){',`    function reverseGeocode(lat,lng){
        document.getElementById('mapAddressPreview').querySelector('span').textContent = 'جارٍ جلب العنوان...';
        fallbackReverseGeocode(lat,lng);
    }
`);
between('    function searchMap(){',"    mapSearchRow.addEventListener('click'",`    function searchMap(){
        var query = mapSearchInput.value.trim();
        if (query.length < 2) { closeMapSuggestions(); return; }
        mapSearchResults.classList.add('is-open');
        mapSearchResults.innerHTML = '<div class="map-result"><span class="map-result-loader" aria-hidden="true"></span><span>جارٍ البحث على الخريطة...</span></div>';
        searchPhoton(query);
    }
`);
between("    var shortNationalInput = document.getElementById('shortNationalAddress');", "    document.addEventListener('click',function(event){",`    var shortNationalInput = document.getElementById('shortNationalAddress');
    if (shortNationalInput) shortNationalInput.addEventListener('input',function(){
        this.value = this.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    });
`);
// All lookup paths above use the existing map providers directly.
between('    function splFetch(params){','    function splFormattedAddress(a){',`    function splFetch(){ return Promise.resolve(null); }
`);
writeFileSync(file,brotliCompressSync(Buffer.from(html),{params:{[constants.BROTLI_PARAM_QUALITY]:5}}));
