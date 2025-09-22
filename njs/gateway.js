let modelMappings = JSON.parse(require('fs').readFileSync('/etc/nginx/model-mappings.json', 'utf8'));

function getModelList(r) {
    // to-do: Check cache before fetching the models from individual services.
    let svc_resp = [];
    let fetchPromises = [];
    let version = r.variables.version;
    for (const model in modelMappings[version]) {
        let url = `${modelMappings[version][model].svc_url}models`
        fetchPromises.push(ngx.fetch(url)
            .then(response => {
                r.error(`fetching ${url}: Status ${response.status}`);
                return response.json();
            }));
        }
    
    Promise.all(fetchPromises)
    .then(results => {
        let consolidatedData = [];
        results.forEach(res => {
            if (res && res.data && Array.isArray(res.data)) {
                consolidatedData = consolidatedData.concat(res.data);
            }
        });
        const finalResponse = {
            object: "list",
            data: consolidatedData
        };
        r.return(200, JSON.stringify(finalResponse, null, 2));
    });    
}

// Export the function so it can be called from the NGINX configuration.
export default { 
    getModelList
};

// cache model-mapping.json when nginx starts
