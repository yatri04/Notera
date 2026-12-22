package app.notera;

import java.util.Locale;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class SecurityConfig {
    static String canonical(String name) {
        return name == null ? "" : name.strip().toLowerCase(Locale.ROOT);
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new Pbkdf2PasswordEncoder("", 16, 600000,
                Pbkdf2PasswordEncoder.SecretKeyFactoryAlgorithm.PBKDF2WithHmacSHA256);
    }

    @Bean
    UserDetailsService students(JdbcTemplate db) {
        return username -> db.query("select username,password_hash from notera_student where username=?",
                (row, i) -> User.withUsername(row.getString(1)).password(row.getString(2))
                        .roles("STUDENT").build(), canonical(username))
                .stream().findFirst().orElseThrow(() -> new UsernameNotFoundException("Unknown account"));
    }

    @Bean
    SecurityFilterChain security(HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(r -> r
                    .requestMatchers("/", "/index.html", "/web/**", "/favicon.ico", "/error", "/healthz",
                            "/api/session", "/api/register", "/api/login").permitAll()
                    .anyRequest().authenticated())
                .formLogin(f -> f.loginProcessingUrl("/api/login")
                    .successHandler((req,res,auth) -> res.setStatus(204))
                    .failureHandler((req,res,err) -> res.setStatus(401)))
                .logout(l -> l.logoutUrl("/api/logout").deleteCookies("NOTERA_SESSION")
                    .logoutSuccessHandler((req,res,auth) -> res.setStatus(204)))
                .requestCache(c -> c.disable())
                .exceptionHandling(e -> e.authenticationEntryPoint((req,res,err) -> res.setStatus(401)))
                .headers(h -> h.contentSecurityPolicy(p -> p.policyDirectives(
                    "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; " +
                    "style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'self'")))
                .build();
    }
}
