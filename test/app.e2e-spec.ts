import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import * as pactum from 'pactum';

import * as dotenv from 'dotenv';
import { AuthDTO } from 'src/auth/dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { EditUserDto } from 'src/user/dto/edit-user.dto';

dotenv.config({ path: '.env.test' });

describe('App e2e', () => {
  let app: INestApplication

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule]
    }).compile()
    app = moduleRef.createNestApplication()
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true
    }))
    await app.init()
    await app.listen(3000)

    pactum.request.setBaseUrl('http://localhost:3000')
  })

  afterAll(() => {
    app.close()
  })

  describe('Auth', () => {
    const dto: AuthDTO = {
      email: "abdullah@gmail.com",
      password: "123"
    }
    describe('Signup', () => {
      it("Should Throw Exception If email empty", () => {
        return pactum.spec().post('/auth/signup').withBody({
          password: dto.password
        }).expectStatus(400)
      })
      it("Should Signup", () => {
        return pactum.spec().post('/auth/signup').withBody(dto).expectStatus(201)
      })
    })
    describe('Signin', () => {
      it("Should Signin", () => {
        return pactum.spec().post('/auth/signin').withBody(dto).expectStatus(200).stores('UserAt', 'access_token')
      })
    })
  })
  describe('User', () => {
    describe('Get me', ()=>{
      it("Should get Current User", ()=>{
        return pactum.spec().get('/users/me').withBearerToken('$S{UserAt}').expectStatus(200)
      })
    })

    describe('Edit User Info', ()=>{
      const userInfo: EditUserDto = {
        firstName: "M.",
        lastName: "Usman"
      }
      it("should edit user info", ()=>{
        return pactum.spec().patch('/users/').withBearerToken('$S{UserAt}').withBody(userInfo).expectStatus(200).inspect()
      })
    })

  })
  describe('Bookmarks', () => {

  })
})