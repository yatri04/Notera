package app.notera;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.security.Principal;
import java.util.*;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
class StudyController {
    private final JdbcTemplate db;
    private final PasswordEncoder passwords;
    private final ObjectMapper json;

    StudyController(JdbcTemplate db, PasswordEncoder passwords, ObjectMapper json) {
        this.db = db;
        this.passwords = passwords;
        this.json = json;
    }

    @GetMapping("/session")
    Map<String,String> session(Principal user, CsrfToken csrf) {
        return Map.of("username", user == null ? "" : user.getName(),
                "token", csrf.getToken(), "header", csrf.getHeaderName());
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    void register(@RequestParam String username, @RequestParam String password, Principal user) {
        String name = SecurityConfig.canonical(username);
        if (user != null) throw new ResponseStatusException(HttpStatus.CONFLICT);
        if (!name.matches("[a-z0-9_]{3,32}") || password.isBlank()
                || password.length() < 12 || password.length() > 128) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        int rows = db.update("""
            insert into notera_student(username,password_hash) values (?,?)
            on conflict (username) do nothing
            """, name, passwords.encode(password));
        if (rows != 1) throw new ResponseStatusException(HttpStatus.CONFLICT);
    }

    record Snapshot(long revision, Progress progress) {}

    @GetMapping("/progress")
    Snapshot read(Principal user) {
        return db.queryForObject("select revision,progress::text from notera_student where username=?",
                (rs,i) -> {
                    long revision = rs.getLong(1);
                    try {
                        return new Snapshot(revision, revision == 0 ? null :
                            json.readValue(rs.getString(2), Progress.class));
                    } catch (JsonProcessingException e) {
                        throw new IllegalStateException("Invalid stored progress", e);
                    }
                }, user.getName());
    }

    @PutMapping("/progress")
    Map<String,Long> save(@RequestBody Snapshot body, Principal user) throws JsonProcessingException {
        if (body.revision() < 0 || body.progress() == null || !body.progress().valid()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        // The session determines the owner. The version prevents silent overwrites from stale tabs.
        int rows = db.update("""
              update notera_student set progress=cast(? as jsonb), revision=revision+1, updated_at=now()
              where username=? and revision=?
              """, json.writeValueAsString(body.progress()), user.getName(), body.revision());
        if (rows != 1) throw new ResponseStatusException(HttpStatus.CONFLICT);
        return Map.of("revision",body.revision()+1);
    }
}
