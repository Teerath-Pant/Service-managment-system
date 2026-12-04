Caddy file for garage

```
public-images.cdn.yourdomain.com {
    reverse_proxy localhost:3902 {
        header_up Host public-images.web.garage.localhost
        health_uri  /health
        health_port 3903
    }
}
```
