import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const studentsData = [
  { studentNumber: '22294298', nameSurname: 'AKMAN HATİCE SILA', department: 'BIL', note: 'XX' },
  { studentNumber: '22194373', nameSurname: 'ALTUN AHMET', department: 'BIL', note: 'XX' },
  { studentNumber: '22394445', nameSurname: 'ARSLAN BERKE', department: 'BIL', note: 'XX' },
  { studentNumber: '22294521', nameSurname: 'ARSLAN SELİNAY', department: 'BIL', note: 'XX' },
  { studentNumber: '22394464', nameSurname: 'ARSLAN UMUT FATİH', department: 'BIL', note: 'XX' },
  { studentNumber: '22294554', nameSurname: 'ASLANGÜL EFE', department: 'BIL', note: 'XX' },
  { studentNumber: '22194465', nameSurname: 'AŞIK AYÇA', department: 'BIL', note: 'XX' },
  { studentNumber: '22393966', nameSurname: 'BABADAĞ KAAN', department: 'BIL', note: 'XX' },
  { studentNumber: '22294748', nameSurname: 'BAĞIRAN MEHMET OZAN', department: 'BIL', note: 'XX' },
  { studentNumber: '22194649', nameSurname: 'BAYDAŞ İPEK', department: 'BIL', note: 'XX' },
  { studentNumber: '22293675', nameSurname: 'BOLATOĞLU MURAT', department: 'BIL', note: 'XX' },
  { studentNumber: '22394918', nameSurname: 'BOSTANCI TUNA', department: 'BIL', note: 'XX' },
  { studentNumber: '22194817', nameSurname: 'CEMİL MUSTAFA MERT', department: 'BIL', note: 'XX' },
  { studentNumber: '22295115', nameSurname: 'CİMBAR MERT', department: 'BIL', note: 'XX' },
  { studentNumber: '22295157', nameSurname: 'ÇAKMAK BEYZA', department: 'BIL', note: 'XX' },
  { studentNumber: '22395239', nameSurname: 'ÇELİK ÖYKÜ', department: 'BIL', note: 'XX' },
  { studentNumber: '22295255', nameSurname: 'ÇELİK ZEYNEP SUDE', department: 'BIL', note: 'XX' },
  { studentNumber: '22295336', nameSurname: 'ÇİMEN ARDA', department: 'BIL', note: 'XX' },
  { studentNumber: '22398823', nameSurname: 'ÇOKLU ECEM NEHİR', department: 'BIL', note: 'XX' },
  { studentNumber: '22395475', nameSurname: 'DEMİRAY PELİN', department: 'BIL', note: 'XX' },
  { studentNumber: '22195123', nameSurname: 'DEMİRCİ MELİH', department: 'BIL', note: 'XX' },
  { studentNumber: '22295474', nameSurname: 'DEMİRCİ UMUT', department: 'BIL', note: 'XX' },
  { studentNumber: '22299599', nameSurname: 'DEVECİ BERKE EMRE', department: 'BIL', note: 'XX' },
  { studentNumber: '22240098', nameSurname: 'DİRİBAŞ ÖYKÜ', department: 'BIL', note: 'XX' },
  { studentNumber: '22295591', nameSurname: 'DOLUNAY ELA', department: 'BIL', note: 'XX' },
  { studentNumber: '22393647', nameSurname: 'DURAN MEHMET AKİF', department: 'BIL', note: 'XX' },
  { studentNumber: '22295682', nameSurname: 'EKEN EMRE', department: 'BIL', note: 'XX' },
  { studentNumber: '22398889', nameSurname: 'EROL İLYAS', department: 'BIL', note: 'XX' },
  { studentNumber: '22395873', nameSurname: 'EROL YUNUS', department: 'BIL', note: 'XX' },
  { studentNumber: '22295873', nameSurname: 'ERTEN AZİZ TOPRAK', department: 'BIL', note: 'XX' },
  { studentNumber: '22299558', nameSurname: 'ESEN OSMAN MERT', department: 'BIL', note: 'XX' },
  { studentNumber: '22395935', nameSurname: 'EVREN AHMET', department: 'BIL', note: 'XX' },
  { studentNumber: '22295989', nameSurname: 'GÖKTAŞ ZEYNEP', department: 'BIL', note: 'XX' },
  { studentNumber: '22298654', nameSurname: 'GÜLER HÜSEYIN AVNİ', department: 'BIL', note: 'XX' },
  { studentNumber: '22393642', nameSurname: 'GÜLLÜ ERDOĞAN MURAT', department: 'BIL', note: 'XX' },
  { studentNumber: '22396156', nameSurname: 'GÜNDOĞAN YAREN DENİZ', department: 'BIL', note: 'XX' },
  { studentNumber: '22399919', nameSurname: 'KAN UMUT YUSUF', department: 'BIL', note: 'XX' },
  { studentNumber: '22195842', nameSurname: 'KARACA MEHMET ALİ', department: 'BIL', note: 'XX' },
  { studentNumber: '22195919', nameSurname: 'KAVGACI BORA', department: 'BIL', note: 'XX' },
  { studentNumber: '22393598', nameSurname: 'KAYA BERK', department: 'BIL', note: 'XX' },
  { studentNumber: '22396632', nameSurname: 'KAYA ZEYNEP BAHAR', department: 'BIL', note: 'XX' },
  { studentNumber: '22296532', nameSurname: 'KAYHAN ÖZLEM', department: 'BIL', note: 'XX' },
  { studentNumber: '22296577', nameSurname: 'KESKİN MUHAMMED EFE', department: 'BIL', note: 'XX' },
  { studentNumber: '22296636', nameSurname: 'KIRMIZI ÇAĞAN', department: 'BIL', note: 'XX' },
  { studentNumber: '22396809', nameSurname: 'KOÇ SELİN', department: 'BIL', note: 'XX' },
  { studentNumber: '22296736', nameSurname: 'KOPARMAL BETÜL NURİYE', department: 'BIL', note: 'XX' },
  { studentNumber: '22096566', nameSurname: 'KÖKSAL SELİM BAHADIR', department: 'BIL', note: 'XX' },
  { studentNumber: '22296796', nameSurname: 'KÖSE EFE CENGİZ', department: 'BIL', note: 'XX' },
  { studentNumber: '22396895', nameSurname: 'KÖSE SELEN GÜNEŞ', department: 'BIL', note: 'XX' },
  { studentNumber: '22396911', nameSurname: 'KULA TOLGA', department: 'BIL', note: 'XX' },
  { studentNumber: '22393558', nameSurname: 'OCAK UYGAR EGEMEN', department: 'BIL', note: 'XX' },
  { studentNumber: '22096798', nameSurname: 'ÖĞÜNÇ RECEP TİBET', department: 'BIL', note: 'XX' },
  { studentNumber: '22397230', nameSurname: 'ÖZCAN MUSTAFA BERKE', department: 'BIL', note: 'XX' },
  { studentNumber: '22297137', nameSurname: 'ÖZDEMİR MUSTAFA TAN', department: 'BIL', note: 'XX' },
  { studentNumber: '22397306', nameSurname: 'ÖZEL DURU', department: 'BIL', note: 'XX' },
  { studentNumber: '22297230', nameSurname: 'ÖZMEN SERDAR KAAN', department: 'BIL', note: 'XX' },
  { studentNumber: '22297319', nameSurname: 'PEKACAR ESRA', department: 'BIL', note: 'XX' },
  { studentNumber: '22196604', nameSurname: 'REYHAN CEM', department: 'BIL', note: 'XX' },
  { studentNumber: '22397576', nameSurname: 'SAKARYA MEHMET KÜRŞAT', department: 'BIL', note: 'XX' },
  { studentNumber: '22397621', nameSurname: 'SARIYILDIZ KAAN', department: 'BIL', note: 'XX' },
  { studentNumber: '22593244', nameSurname: 'SAZ AHMET ERCAN', department: 'BIL', note: 'XX' },
  { studentNumber: '22397653', nameSurname: 'SEBER KAAN EMRE', department: 'BIL', note: 'XX' },
  { studentNumber: '22297494', nameSurname: 'SEVİNÇ BEKİR', department: 'BIL', note: 'XX' },
  { studentNumber: '22397817', nameSurname: 'ŞAHİN JANTUĞ', department: 'BIL', note: 'XX' },
  { studentNumber: '22397881', nameSurname: 'ŞENAY EKREM BORA', department: 'BIL', note: 'XX' },
  { studentNumber: '22297786', nameSurname: 'TEKELİ ATA EREN', department: 'BIL', note: 'XX' },
  { studentNumber: '22196943', nameSurname: 'TIRPAN SENA', department: 'BIL', note: 'XX' },
  { studentNumber: '22398092', nameSurname: 'TOLON FATMA AYÇA', department: 'BIL', note: 'XX' },
  { studentNumber: '22398172', nameSurname: 'TURASAY EVREN', department: 'BIL', note: 'XX' },
  { studentNumber: '22398195', nameSurname: 'TÜMAY PARLA', department: 'BIL', note: 'XX' },
  { studentNumber: '22398235', nameSurname: 'TÜRKYILMAZ AYŞE SUDE', department: 'BIL', note: 'XX' },
  { studentNumber: '22398299', nameSurname: 'URAL DENİZ RONALDO DA CONCEİÇAO', department: 'BIL', note: 'XX' },
  { studentNumber: '22293192', nameSurname: 'ÜNAL BÜŞRA', department: 'BIL', note: 'XX' },
  { studentNumber: '22398379', nameSurname: 'ÜNLÜ ESMA NİL', department: 'BIL', note: 'XX' },
  { studentNumber: '22398472', nameSurname: 'YANIK ELİF', department: 'BIL', note: 'XX' },
  { studentNumber: '22298208', nameSurname: 'YAVUZ BERTUĞ ŞEREF', department: 'BIL', note: 'XX' },
  { studentNumber: '22393639', nameSurname: 'YETİM GÜLBEYAZ', department: 'BIL', note: 'XX' },
  { studentNumber: '22398618', nameSurname: 'YILDIZ REHA', department: 'BIL', note: 'XX' },
  { studentNumber: '22197367', nameSurname: 'YILMAM MEHMET KAAN', department: 'BIL', note: 'XX' },
];

async function main() {
  console.log('Seeding students...');
  
  const result = await prisma.student.createMany({
    data: studentsData,
    skipDuplicates: true,
  });

  console.log(`Created ${result.count} students`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

