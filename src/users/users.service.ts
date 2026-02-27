import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from './schema/user.schema'; // เปลี่ยนพาธตรงนี้ให้ตรงกับโฟลเดอร์ของคุณ

@Injectable()
export class UsersService {
    constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) { }

    findByEmail(email: string) {
        return this.userModel.findOne({ email }).exec();
    }

    findByEmailWithSecrets(email: string) {
        return this.userModel.findOne({ email }).select('+passwordHash +refreshTokenHash').exec();
    }

    findByIdWithRefresh(userId: string) {
        return this.userModel.findById(userId).select('+refreshTokenHash').exec();
    }

    create(data: { email: string; passwordHash: string; role?: UserRole }) {
        return this.userModel.create({
            email: data.email,
            passwordHash: data.passwordHash,
            role: data.role ?? 'user',
        });
    }

    setRefreshTokenHash(userId: string, refreshTokenHash: string | null) {
        return this.userModel.updateOne({ _id: userId }, { refreshTokenHash }).exec();
    }

    setRole(userId: string, role: UserRole) {
        return this.userModel.updateOne({ _id: userId }, { role }).exec();
    }
}