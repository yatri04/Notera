package app.notera;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

final class NeonDatabase {
    private NeonDatabase() {}

    // Only pass the host and database to JDBC. Never forward URI parameters or log credentials.
    static Map<String,Object> properties(String raw) {
        try {
            URI uri = URI.create(raw.strip());
            String host = uri.getHost();
            String path = uri.getRawPath();
            if (!"postgresql".equalsIgnoreCase(uri.getScheme())
                    || host == null || !host.endsWith(".neon.tech")
                    || path == null || !path.matches("/[a-zA-Z0-9_-]+")
                    || uri.getRawUserInfo() == null || uri.getFragment() != null
                    || (uri.getPort() != -1 && uri.getPort() != 5432)) {
                throw new IllegalArgumentException();
            }
            String[] parts = uri.getRawUserInfo().split(":", 2);
            if (parts.length != 2 || parts[0].isBlank() || parts[1].isBlank()) {
                throw new IllegalArgumentException();
            }
            String jdbc = "jdbc:postgresql://" + host + ":5432" + path
                    + "?sslmode=verify-full&sslfactory=org.postgresql.ssl.DefaultJavaSSLFactory"
                    + "&channelBinding=require&connectTimeout=15";
            return Map.of("DB_URL", jdbc, "DB_USER", decode(parts[0]), "DB_PASSWORD", decode(parts[1]));
        } catch (IllegalArgumentException ignored) {
            throw new IllegalArgumentException("NEON_DATABASE_URL must be a Neon PostgreSQL connection URI.");
        }
    }

    private static String decode(String value) {
        return URLDecoder.decode(value.replace("+", "%2B"), StandardCharsets.UTF_8);
    }
}
