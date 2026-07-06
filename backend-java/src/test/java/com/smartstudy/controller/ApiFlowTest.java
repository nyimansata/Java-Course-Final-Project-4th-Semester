package com.smartstudy.controller;

import com.jayway.jsonpath.JsonPath;
import com.smartstudy.backendjava.BackendJavaApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = BackendJavaApplication.class)
@AutoConfigureMockMvc
class ApiFlowTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void registerUserAndFetchProtectedData() throws Exception {
        String registerJson = "{\"name\":\"Alice\",\"email\":\"alice@example.com\",\"password\":\"password\"}";

        MvcResult registerResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson))
                .andExpect(status().isOk())
                .andReturn();

        String token = JsonPath.read(registerResult.getResponse().getContentAsString(), "$.token");

        mockMvc.perform(get("/api/subjects")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/assignments")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/exams")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }
}
