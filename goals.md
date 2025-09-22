## Goal: Build a "simple" API gateway
This project is to build an API gaetway, that will route requests from the end user to services defined in `model-mappings.json`.


The API gateway should present a single open-ai compatible api on https://<api-gateway-host>/<api_version_no>, and handle different model request by using the following logic:

1. lookup `api_version_no` in the URL in the `model-mappings.json`. If the `api_version_no` exists, lookup `model` from the request body. Based on 'model' and 'api_version_no' in the `model-mappings.json`, route the request to the correct `svc_url` on the original request path. E.g.
```
original request: 
$ curl http://<api-gateway-host>/v2/chat/completions \
-H "Content-Type: application/json" \
-d '{
  "model": "RedHatAI/Mistral-Nemo-Instruct-2407-FP8",
  "messages": [
    {
      "role": "user",
        "content": "I want to create an application that allows users to start docker container service on my backend infrastructure for Jupiter notebooks. After the user has specified the requirements, the container is spun up, and a unique URL prefix is generated to access the Jupyter notebook ui. I do not need authentication. Ask any other question to clarify requirements"
      }
    ],
    "temperature": 0.6,
    "top_p": 0.95,
    "max_tokens": 4000
  }'

svc_url (from model-mappings.json for "v2"->"RedHatAI/Mistral-Nemo-Instruct-2407-FP8"):
 "http://192.168.0.233:31445/v1/"

Thus 
http://<api-gateway-host>/v2/chat/completions 
will be routed to 
http://192.168.0.233:31445/v1/chat/completions

```

3. Asyn cache `{svc_url}/models` url response for all the models in `model-mappings.json`. If the model response is 200 for a service, then use it for routing. 

4. If the request is `https://<api-gateway-host>/<api_version_no>/models`, we will provide a consolidated list of models configured behind the `version_no` api gateway. E.g. `curl https://<api-gateway-host>/v2/models` should call `{svc_url}/models` for all the `v2` models configured in `model-mappings.json`, consolidate the results and send it as a json list object. 
```
{"object":"list","data":[{"id":"Qwen/Qwen3-Coder-30B-A3B-Instruct-FP8","object":"model","created":1758538042,"owned_by":"vllm","root":"Qwen/Qwen3-Coder-30B-A3B-Instruct-FP8","parent":null,"max_model_len":237568,"permission":[{"id":"modelperm-9232d4ab5ddd47b1b0feede97fba1bef","object":"model_permission","created":1758538042,"allow_create_engine":false,"allow_sampling":true,"allow_logprobs":true,"allow_search_indices":false,"allow_view":true,"allow_fine_tuning":false,"organization":"*","group":null,"is_blocking":false}]}, 
{"id":"openai/gpt-oss-20b","object":"model","created":1758537624,"owned_by":"vllm","root":"openai/gpt-oss-20b","parent":null,"max_model_len":131072,"permission":[{"id":"modelperm-afc7d4f332d8438da2210f432b37ac03","object":"model_permission","created":1758537624,"allow_create_engine":false,"allow_sampling":true,"allow_logprobs":true,"allow_search_indices":false,"allow_view":true,"allow_fine_tuning":false,"organization":"*","group":null,"is_blocking":false}]}, 
{"id":"RedHatAI/Mistral-Nemo-Instruct-2407-FP8","object":"model","created":1758537620,"owned_by":"vllm","root":"RedHatAI/Mistral-Nemo-Instruct-2407-FP8","parent":null,"max_model_len":12000,"permission":[{"id":"modelperm-1a07ed95fc2643d29c4291f974542bd3","object":"model_permission","created":1758537620,"allow_create_engine":false,"allow_sampling":true,"allow_logprobs":true,"allow_search_indices":false,"allow_view":true,"allow_fine_tuning":false,"organization":"*","group":null,"is_blocking":false}]}]}
```

5. I'd like to use docker compose to setup openresty to do this routing. Also use htpasswd file to specify api authentication keys.

6. Use nginx:latest image, and do not create a new image (or docker compose file) for this task. Use njs to write the logic.

7. model-mapping and htpasswd can be updated at runtime.Thus all the configuration like nginx config, htpasswd, model-mapping configuration and routing logic should be loaded from a bind mount directory. 
