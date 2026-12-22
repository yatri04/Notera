package app.notera;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class NeonDatabaseTest {
    @Test void separatesCredentialsAndEnforcesTls() {
        var properties = NeonDatabase.properties(
                "postgresql://example:t%40st%3A%2B+a@ep-test-pooler.ap-southeast-1.aws.neon.tech/notera?sslmode=require");
        assertEquals("example", properties.get("DB_USER"));
        assertEquals("t@st:++a", properties.get("DB_PASSWORD"));
        String url = (String)properties.get("DB_URL");
        assertTrue(url.contains("sslmode=verify-full"));
        assertTrue(url.contains("channelBinding=require"));
        assertFalse(url.contains("example"));
        assertFalse(url.contains("t%40st"));
    }

    @Test void refusesInvalidUrisWithoutLeakingSecrets() {
        for (String input : new String[]{"postgresql://test:exampleSecret@wrong.invalid/db",
                "postgresql://test:exampleSecret@ep-test.neon.tech/", "invalid exampleSecret"}) {
            var ex = assertThrows(IllegalArgumentException.class, () -> NeonDatabase.properties(input));
            assertFalse(ex.getMessage().contains("exampleSecret"));
            assertNull(ex.getCause());
        }
    }
}
