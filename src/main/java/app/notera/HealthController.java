package app.notera;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class HealthController {
    // Startup already requires schema initialization. Avoid waking Neon on idle probes.
    @GetMapping("/healthz")
    String live() {
        return "ok";
    }
}
