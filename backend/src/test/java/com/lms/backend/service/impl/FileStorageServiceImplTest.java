package com.lms.backend.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.Uploader;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class FileStorageServiceImplTest {

    @Test
    void storeFileRejectsEmptyFile() {
        Cloudinary cloudinary = mock(Cloudinary.class);
        FileStorageServiceImpl service = new FileStorageServiceImpl(cloudinary, "cloud", "key", "secret");
        MockMultipartFile empty = new MockMultipartFile("file", "empty.png", "image/png", new byte[0]);

        assertThrows(IllegalArgumentException.class, () -> service.storeFile(empty));
    }

    @Test
    void storeFileFailsWhenCloudinaryCredentialsMissing() {
        Cloudinary cloudinary = mock(Cloudinary.class);
        FileStorageServiceImpl service = new FileStorageServiceImpl(cloudinary, "", "", "");
        MockMultipartFile file = new MockMultipartFile("file", "a.png", "image/png", "data".getBytes(StandardCharsets.UTF_8));

        assertThrows(IllegalStateException.class, () -> service.storeFile(file));
    }

    @Test
    void storeFileReturnsCloudinarySecureUrl() throws Exception {
        Cloudinary cloudinary = mock(Cloudinary.class);
        Uploader uploader = mock(Uploader.class);
        when(cloudinary.uploader()).thenReturn(uploader);
        when(uploader.upload(any(byte[].class), anyMap()))
                .thenReturn(Map.of("secure_url", "https://res.cloudinary.com/demo/image/upload/v1/learnsphere/test.png"));

        FileStorageServiceImpl service = new FileStorageServiceImpl(cloudinary, "cloud", "key", "secret");
        MockMultipartFile file = new MockMultipartFile("file", "test.png", "image/png", "img".getBytes(StandardCharsets.UTF_8));

        String url = service.storeFile(file);
        assertEquals("https://res.cloudinary.com/demo/image/upload/v1/learnsphere/test.png", url);
    }
}
