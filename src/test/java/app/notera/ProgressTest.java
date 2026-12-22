package app.notera;

import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
import org.junit.jupiter.api.Test;

class ProgressTest {
    private Progress example(List<String> plan, String language, Progress.Focus timer) {
        return new Progress(List.of("1","0-0-0"),List.of(),plan,Map.of(),Map.of(),
                15,timer,"0-0-0",language,false);
    }

    @Test void acceptsStudyTimer() {
        assertTrue(example(List.of("0-0-0"),"C++",new Progress.Focus("0-0-0",900,0,125)).valid());
    }
    @Test void rejectsMalformedState() {
        assertFalse(example(List.of("1-2-3","1-2-3"),"Java",null).valid());
        assertFalse(example(List.of("1-2-3"),"HTML",null).valid());
        assertFalse(example(List.of("<html>"),"Java",null).valid());
        assertFalse(example(List.of(),"Java",new Progress.Focus("0-0-0",300,0,321)).valid());
    }
    @Test void usernamesAreCaseInsensitive() {
        assertEquals("student_1",SecurityConfig.canonical(" Student_1 "));
    }
}
