import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "./../src/app.module";

describe("UserController (e2e)", () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply the same configuration as main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      })
    );

    await app.init();

    // Set up auth token for tests
    authToken = "test-bearer-token-12345";
  });

  afterAll(async () => {
    await app.close();
  });

  describe("POST /users", () => {
    it("should create a new user with valid data", () => {
      const userData = {
        name: "Test User",
        email: "test@example.com",
        age: 25,
        role: "user",
      };

      return request(app.getHttpServer())
        .post("/users")
        .set("Authorization", `Bearer ${authToken}`)
        .send(userData)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty("id");
          expect(res.body.name).toBe(userData.name);
          expect(res.body.email).toBe(userData.email);
          expect(res.body.age).toBe(userData.age);
          expect(res.body.role).toBe(userData.role);
        });
    });

    it("should fail to create user with invalid email", () => {
      const userData = {
        name: "Test User",
        email: "invalid-email",
        age: 25,
      };

      return request(app.getHttpServer())
        .post("/users")
        .set("Authorization", `Bearer ${authToken}`)
        .send(userData)
        .expect(400);
    });

    it("should fail to create user with missing name", () => {
      const userData = {
        email: "test2@example.com",
        age: 25,
      };

      return request(app.getHttpServer())
        .post("/users")
        .set("Authorization", `Bearer ${authToken}`)
        .send(userData)
        .expect(400);
    });

    it("should fail without authorization header", () => {
      const userData = {
        name: "Test User",
        email: "test@example.com",
        age: 25,
      };

      return request(app.getHttpServer())
        .post("/users")
        .send(userData)
        .expect(401);
    });
  });

  describe("GET /users", () => {
    it("should get all users", () => {
      return request(app.getHttpServer())
        .get("/users")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("data");
          expect(res.body).toHaveProperty("pagination");
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it("should filter users by role", () => {
      return request(app.getHttpServer())
        .get("/users?role=admin")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(
            res.body.data.every((user: any) => user.role === "admin")
          ).toBe(true);
        });
    });

    it("should filter users by age range", () => {
      return request(app.getHttpServer())
        .get("/users?minAge=20&maxAge=40")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          res.body.data.forEach((user: any) => {
            expect(user.age).toBeGreaterThanOrEqual(20);
            expect(user.age).toBeLessThanOrEqual(40);
          });
        });
    });

    it("should search users by name or email", () => {
      return request(app.getHttpServer())
        .get("/users?search=john")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);
    });

    it("should handle pagination", () => {
      return request(app.getHttpServer())
        .get("/users?page=1&limit=2")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.data.length).toBeLessThanOrEqual(2);
          expect(res.body.pagination.page).toBe(1);
          expect(res.body.pagination.limit).toBe(2);
        });
    });
  });

  describe("GET /users/stats", () => {
    it("should get user statistics", () => {
      return request(app.getHttpServer())
        .get("/users/stats")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("total");
          expect(res.body).toHaveProperty("byRole");
          expect(res.body).toHaveProperty("averageAge");
          expect(res.body).toHaveProperty("ageRange");
        });
    });
  });

  describe("GET /users/:id", () => {
    it("should get user by valid ID", async () => {
      // First create a user to get its ID
      const createResponse = await request(app.getHttpServer())
        .post("/users")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Test User for Get",
          email: "testget@example.com",
          age: 30,
        });

      const userId = createResponse.body.id;

      return request(app.getHttpServer())
        .get(`/users/${userId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(userId);
        });
    });

    it("should return 404 for non-existent user", () => {
      return request(app.getHttpServer())
        .get("/users/non-existent-id")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe("PATCH /users/:id", () => {
    let userId: string;

    beforeEach(async () => {
      // Create a user for update tests
      const createResponse = await request(app.getHttpServer())
        .post("/users")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Test User for Update",
          email: "testupdate@example.com",
          age: 25,
        });
      userId = createResponse.body.id;
    });

    it("should update user with valid data", () => {
      const updateData = {
        name: "Updated Test User",
        age: 30,
      };

      return request(app.getHttpServer())
        .patch(`/users/${userId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send(updateData)
        .expect(200)
        .expect((res) => {
          expect(res.body.name).toBe(updateData.name);
          expect(res.body.age).toBe(updateData.age);
        });
    });

    it("should fail to update with invalid data", () => {
      const updateData = {
        age: -5, // Invalid age
      };

      return request(app.getHttpServer())
        .patch(`/users/${userId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send(updateData)
        .expect(400);
    });

    it("should return 404 for non-existent user", () => {
      const updateData = { name: "Updated Name" };

      return request(app.getHttpServer())
        .patch("/users/non-existent-id")
        .set("Authorization", `Bearer ${authToken}`)
        .send(updateData)
        .expect(404);
    });
  });

  describe("DELETE /users/:id", () => {
    let userId: string;

    beforeEach(async () => {
      // Create a user for delete tests
      const createResponse = await request(app.getHttpServer())
        .post("/users")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Test User for Delete",
          email: "testdelete@example.com",
          age: 25,
        });
      userId = createResponse.body.id;
    });

    it("should delete user with valid ID", () => {
      return request(app.getHttpServer())
        .delete(`/users/${userId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toBe("User deleted successfully");
        });
    });

    it("should return 404 for non-existent user", () => {
      return request(app.getHttpServer())
        .delete("/users/non-existent-id")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe("Health Check", () => {
    it("should return health status", () => {
      return request(app.getHttpServer())
        .get("/health")
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe("ok");
        });
    });
  });

  describe("App Info", () => {
    it("should return app information", () => {
      return request(app.getHttpServer())
        .get("/")
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("name");
          expect(res.body).toHaveProperty("version");
          expect(res.body).toHaveProperty("endpoints");
        });
    });
  });
});
