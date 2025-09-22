let modelMappings = null;
const CACHE_REFRESH_INTERVAL = 300000; // 5 minutes in milliseconds
function refreshModelMappings() {
    // Check if cache needs refresh (every 5 minutes)
    try {
        // Attempt to read the file
        const file = require('fs').readFileSync('/etc/nginx/model-mappings.json', 'utf8');
        modelMappings = JSON.parse(file);
        console.log("Model mappings refreshed at " + new Date().toISOString());
    } catch (e) {
        if (!modelMappings) {
            throw new Error("Failed to load model mappings and no cached version available");
        }
        console.warn("Failed to refresh model mappings, keeping old cache");
    }
}
// A function that takes the request object 'r' as an argument.
function hello(r) {
    // Send a 200 OK response with the "Hello world!" body.
    r.return(200, `Version from url ${r.variables.version}\n`);
    version = r.variables.version;
}

// Export the function so it can be called from the NGINX configuration.
export default { 
    hello,
    refreshModelMappings
 };

// cache model-mapping.json when nginx starts
