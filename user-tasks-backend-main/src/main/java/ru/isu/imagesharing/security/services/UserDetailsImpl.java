package ru.isu.imagesharing.security.services;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import ru.isu.imagesharing.model.User;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.Collection;
import java.util.List;

public class UserDetailsImpl implements UserDetails {

    private String username;
    @JsonIgnore
    private String password;
    private String role;
    private String avatarImage;
    private Integer collectionId;
    private Collection<? extends GrantedAuthority> authorities;

private Integer id;

public Integer getId() {
    return id;
}

public UserDetailsImpl(Integer id,
                       String username,
                       String password,
                       String role,
                       String avatarImage,
                       Integer collectionId,
                       Collection<? extends GrantedAuthority> authorities) {
    this.id = id;
    this.username = username;
    this.password = password;
    this.role = role;
    this.avatarImage = avatarImage;
    this.collectionId = collectionId;
    this.authorities = authorities;
}

public static UserDetailsImpl build(User user) {
    List<GrantedAuthority> authorities = List.of(new SimpleGrantedAuthority(user.getRole()));

    return new UserDetailsImpl(
            user.getId(),                 // ✅ передаём id
            user.getUsername(),
            user.getPassword(),
            user.getRole(),
            user.getAvatarImage(),
            user.getCollectionId(),
            authorities
    );
}

    


    public String getRole() { return role; }
    public String getAvatarImage() { return avatarImage; }
    public Integer getCollectionId() { return collectionId; }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() { return authorities; }
    @Override
    public String getPassword() { return password; }
    @Override
    public String getUsername() { return username; }
    @Override
    public boolean isAccountNonExpired() { return true; }
    @Override
    public boolean isAccountNonLocked() { return true; }
    @Override
    public boolean isCredentialsNonExpired() { return true; }
    @Override
    public boolean isEnabled() { return true; }
}
