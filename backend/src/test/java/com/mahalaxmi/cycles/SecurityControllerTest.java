package com.mahalaxmi.cycles;

import com.mahalaxmi.cycles.controller.PublicController;
import com.mahalaxmi.cycles.entity.BusinessSettings;
import com.mahalaxmi.cycles.mapper.DtoMapper;
import com.mahalaxmi.cycles.repository.AdminUserRepository;
import com.mahalaxmi.cycles.security.JwtService;
import com.mahalaxmi.cycles.security.SecurityConfig;
import com.mahalaxmi.cycles.service.CatalogService;
import com.mahalaxmi.cycles.service.SettingsService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = PublicController.class)
@Import({SecurityConfig.class, JwtService.class, DtoMapper.class})
class SecurityControllerTest {

    @Autowired private MockMvc mockMvc;

    @MockBean private CatalogService catalogService;
    @MockBean private SettingsService settingsService;
    @MockBean private AdminUserRepository adminRepo;

    @Test
    void publicBootstrapIsAccessibleWithoutAuth() throws Exception {
        when(settingsService.getOrDefaultSettings()).thenReturn(new BusinessSettings());
        when(catalogService.listCategories(true)).thenReturn(List.of());
        when(catalogService.listPublicProducts()).thenReturn(List.of());

        mockMvc.perform(get("/api/public/bootstrap"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.settings.shopName").value("MahaLaxmi Cycles"));
    }

    @Test
    void invalidEnquiryMobileIsRejectedWith400() throws Exception {
        mockMvc.perform(post("/api/public/enquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Test\",\"mobile\":\"123\",\"email\":\"test@example.com\",\"message\":\"Hi\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void unauthenticatedAdminEndpointIsBlocked() throws Exception {
        mockMvc.perform(get("/api/admin/bootstrap"))
                .andExpect(status().isForbidden());
    }
}
