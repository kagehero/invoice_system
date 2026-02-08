import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Vendor from '../models/Vendor.js';
import Site from '../models/Site.js';
import Project from '../models/Project.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/kowa_invoice';

async function seed() {
  await mongoose.connect(MONGODB_URI);
  await User.deleteMany({});
  await Vendor.deleteMany({});
  await Site.deleteMany({});
  await Project.deleteMany({});

  const vendor1 = await Vendor.create({
    companyName: '佐々金物株式会社',
    companyNameKana: 'ササカナモノ',
    postalCode: '457-0022',
    address: '名古屋市南区明円町333番地の３',
    tel: '052-693-7801',
    fax: '052-693-7802',
    representativeTitle: '代表取締役',
    representativeName: '武田　良介',
    contactPerson: '太郎',
    invoiceNumber: 'T12345678',
    bankName: '名古屋銀行',
    bankBranch: '野並支店',
    accountType: '当座預金',
    accountNumber: '3518272',
    accountHolder: '佐々金物株式会社　代表取締役　武田　良介',
    defaultInvoiceType: 'progress',
    taxRate: 0.1,
    isActive: true,
  });

  const site1 = await Site.create({
    name: 'シュガーヒルズ矢田',
    address: '名古屋市',
    isActive: true,
  });

  const project1 = await Project.create({
    name: 'シュガーヒルズ矢田',
    siteId: site1._id,
    contractAmount: 10000000,
    taxRate: 0.1,
    isActive: true,
  });

  await User.create([
    { email: 'admin@kowa.co.jp', password: 'admin123', name: '管理者', role: 'admin' },
    { email: 'vendor@example.com', password: 'vendor123', name: '武田　良介', role: 'vendor', vendorId: vendor1._id },
    { email: 'site@kowa.co.jp', password: 'site123', name: '現場担当', role: 'site_staff', siteIds: [site1._id] },
    { email: 'director@kowa.co.jp', password: 'director123', name: '所長', role: 'site_director', siteIds: [site1._id] },
    { email: 'executive@kowa.co.jp', password: 'exec123', name: '役員', role: 'executive' },
    { email: 'accounting@kowa.co.jp', password: 'acc123', name: '経理', role: 'accounting' },
  ]);

  console.log('Seed done. Users: admin@kowa.co.jp / admin123, vendor@example.com / vendor123, site@kowa.co.jp / site123, director@kowa.co.jp / director123, executive@kowa.co.jp / exec123, accounting@kowa.co.jp / acc123');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
