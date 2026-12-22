package app.notera;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class NoteraApplication {
    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(NoteraApplication.class);
        String neonUrl = System.getenv("NEON_DATABASE_URL");
        if (neonUrl != null) app.setDefaultProperties(NeonDatabase.properties(neonUrl));
        app.run(args);
    }
}
