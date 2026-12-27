// Generated from nuhil/bangladesh-geocode + Dhaka Metro DMP thanas
export interface BDDistrict {
  name: string;
  thanas: string[];
}

export interface BDDivision {
  name: string;
  districts: BDDistrict[];
}

export const INSIDE_DHAKA_CHARGE = 60;
export const OUTSIDE_DHAKA_CHARGE = 120;
export const MAX_SAVED_ADDRESSES = 3;

export function isInsideDhakaDistrict(district?: string): boolean {
  return (district || "").trim().toLowerCase() === "dhaka";
}

export function getDeliveryZone(district?: string): "inside_dhaka" | "outside_dhaka" {
  return isInsideDhakaDistrict(district) ? "inside_dhaka" : "outside_dhaka";
}

export function getDeliveryChargeByDistrict(district?: string): number {
  return isInsideDhakaDistrict(district) ? INSIDE_DHAKA_CHARGE : OUTSIDE_DHAKA_CHARGE;
}

export function getDeliveryZoneLabel(district?: string): string {
  return isInsideDhakaDistrict(district) ? "Inside Dhaka" : "Outside Dhaka";
}

export const BD_LOCATIONS: BDDivision[] = [
  {
    "name": "Barishal",
    "districts": [
      {
        "name": "Barguna",
        "thanas": [
          "Amtali",
          "Bamna",
          "Barguna Sadar",
          "Betagi",
          "Patharghata",
          "Taltali"
        ]
      },
      {
        "name": "Barishal",
        "thanas": [
          "Agailjhara",
          "Babuganj",
          "Bakerganj",
          "Banaripara",
          "Barishal Sadar (Kotwali)",
          "Gaurnadi",
          "Hijla",
          "Mehendiganj",
          "Muladi",
          "Ujirpur"
        ]
      },
      {
        "name": "Bhola",
        "thanas": [
          "Bhola Sadar",
          "Borhanuddin",
          "Charfasson",
          "Daulatkhan",
          "Lalmohan",
          "Monpura",
          "Tazumuddin"
        ]
      },
      {
        "name": "Jhalokati",
        "thanas": [
          "Jhalokathi Sadar",
          "Kanthalia",
          "Nalchhity",
          "Rajapur"
        ]
      },
      {
        "name": "Patuakhali",
        "thanas": [
          "Bauphal",
          "Dashmina",
          "Dumki",
          "Galachipa",
          "Kalapara",
          "Mirzaganj",
          "Patuakhali Sadar",
          "Rangabali"
        ]
      },
      {
        "name": "Pirojpur",
        "thanas": [
          "Bhandaria",
          "Indurkani",
          "Kawkhali",
          "Mathbaria",
          "Nazirpur",
          "Nesarabad (Swarupkathi)",
          "Pirojpur Sadar"
        ]
      }
    ]
  },
  {
    "name": "Chattogram",
    "districts": [
      {
        "name": "Bandarban",
        "thanas": [
          "Alikadam",
          "Bandarban Sadar",
          "Lama",
          "Naikkhongchhari",
          "Rowangchhari",
          "Ruma",
          "Thanchi"
        ]
      },
      {
        "name": "Brahmanbaria",
        "thanas": [
          "Akhaura",
          "Ashuganj",
          "Banchharampur",
          "Bijoynagar",
          "Brahmanbaria Sadar",
          "Kasba",
          "Nabinagar",
          "Nasirnagar",
          "Sarail"
        ]
      },
      {
        "name": "Chandpur",
        "thanas": [
          "Chandpur Sadar",
          "Faridganj",
          "Haimchar",
          "Hajiganj",
          "Kachua",
          "Matlab Dakkhin",
          "Matlab Uttar",
          "Shahrasti"
        ]
      },
      {
        "name": "Chattogram",
        "thanas": [
          "Anwara",
          "Banshkhali",
          "Boalkhali",
          "Chandanaish",
          "Fatikchhari",
          "Hathazari",
          "Karnaphuli",
          "Lohagara",
          "Mirsarai",
          "Patiya",
          "Rangunia",
          "Raozan",
          "Sandwip",
          "Satkania",
          "Sitakunda"
        ]
      },
      {
        "name": "Cox's Bazar",
        "thanas": [
          "Chakaria",
          "Coxs Bazar Sadar",
          "Eidgaon",
          "Kutubdia",
          "Maheshkhali",
          "Pekua",
          "Ramu",
          "Teknaf",
          "Ukhia"
        ]
      },
      {
        "name": "Cumilla",
        "thanas": [
          "Adarsha Sadar",
          "Barura",
          "Brahmanpara",
          "Burichang",
          "Chandina",
          "Chauddagram",
          "Daudkandi",
          "Debidwar",
          "Homna",
          "Laksam",
          "Lalmai",
          "Manoharganj",
          "Meghna",
          "Muradnagar",
          "Nangalkot",
          "Sadar Dakkhin",
          "Titas"
        ]
      },
      {
        "name": "Feni",
        "thanas": [
          "Chhagalnaiya",
          "Daganbhuiyan",
          "Feni Sadar",
          "Fulgazi",
          "Parashuram",
          "Sonagazi"
        ]
      },
      {
        "name": "Khagrachhari",
        "thanas": [
          "Dighinala",
          "Guimara",
          "Khagrachhari Sadar",
          "Lakkhichhari",
          "Mahalchhari",
          "Manikchhari",
          "Matiranga",
          "Panchhari",
          "Ramgarh"
        ]
      },
      {
        "name": "Lakshmipur",
        "thanas": [
          "Kamalnagar",
          "Lakshmipur Sadar",
          "Raipur",
          "Ramganj",
          "Ramgati"
        ]
      },
      {
        "name": "Noakhali",
        "thanas": [
          "Begumganj",
          "Chatkhil",
          "Companiganj",
          "Hatiya",
          "Kabirhat",
          "Noakhali Sadar",
          "Senbag",
          "Sonaimuri",
          "Subarnachar"
        ]
      },
      {
        "name": "Rangamati",
        "thanas": [
          "Baghaichhari",
          "Barkal",
          "Belaichhari",
          "Jurachhari",
          "Kaptai",
          "Kawkhali",
          "Langadu",
          "Naniarchar",
          "Rajasthali",
          "Rangamati Sadar"
        ]
      }
    ]
  },
  {
    "name": "Dhaka",
    "districts": [
      {
        "name": "Dhaka",
        "thanas": [
          "Adabor",
          "Badda",
          "Banani",
          "Bangshal",
          "Bhashantek",
          "Cantonment",
          "Chawkbazar",
          "Dakshinkhan",
          "Darus Salam",
          "Demra",
          "Dhamrai",
          "Dhanmondi",
          "Dohar",
          "Gandaria",
          "Gulshan",
          "Hatirjheel",
          "Hazaribagh",
          "Jatrabari",
          "Kadamtali",
          "Kafrul",
          "Kalabagan",
          "Kamrangirchar",
          "Keraniganj",
          "Khilgaon",
          "Khilkhet",
          "Kotwali",
          "Lalbagh",
          "Mirpur Model",
          "Mohammadpur",
          "Motijheel",
          "Mugda",
          "Nawabganj",
          "New Market",
          "Pallabi",
          "Paltan",
          "Ramna",
          "Rampura",
          "Rupnagar",
          "Sabujbagh",
          "Savar",
          "Shah Ali",
          "Shahbagh",
          "Sher-e-Bangla Nagar",
          "Shyampur",
          "Sutrapur",
          "Tejgaon",
          "Tejgaon Industrial Area",
          "Turag",
          "Uttara East",
          "Uttara West",
          "Uttarkhan",
          "Vatara",
          "Wari"
        ]
      },
      {
        "name": "Faridpur",
        "thanas": [
          "Alfadanga",
          "Bhanga",
          "Boalmari",
          "Char Bhadrasan",
          "Faridpur Sadar",
          "Madhukhali",
          "Nagarkanda",
          "Sadarpur",
          "Saltha"
        ]
      },
      {
        "name": "Gazipur",
        "thanas": [
          "Gazipur Sadar",
          "Kaliakair",
          "Kaliganj",
          "Kapasia",
          "Sreepur"
        ]
      },
      {
        "name": "Gopalganj",
        "thanas": [
          "Gopalganj Sadar",
          "Kashiani",
          "Kotalipara",
          "Muksudpur",
          "Tungipara"
        ]
      },
      {
        "name": "Kishoreganj",
        "thanas": [
          "Austagram",
          "Bajitpur",
          "Bhairab",
          "Hossainpur",
          "Itna",
          "Karimganj",
          "Katiadi",
          "Kishoreganj Sadar",
          "Kuliarchar",
          "Mithamain",
          "Nikli",
          "Pakundia",
          "Tarail"
        ]
      },
      {
        "name": "Madaripur",
        "thanas": [
          "Dasar",
          "Kalkini",
          "Madaripur Sadar",
          "Rajoir",
          "Shibchar"
        ]
      },
      {
        "name": "Manikganj",
        "thanas": [
          "Daulatpur",
          "Ghior",
          "Harirampur",
          "Manikganj Sadar",
          "Saturia",
          "Shibalay",
          "Singair"
        ]
      },
      {
        "name": "Munshiganj",
        "thanas": [
          "Gazaria",
          "Louhajang",
          "Munshiganj Sadar",
          "Sirajdikhan",
          "Sreenagar",
          "Tongibari"
        ]
      },
      {
        "name": "Narayanganj",
        "thanas": [
          "Araihazar",
          "Bandar",
          "Narayanganj Sadar",
          "Rupganj",
          "Sonargaon"
        ]
      },
      {
        "name": "Narsingdi",
        "thanas": [
          "Belabo",
          "Manohardi",
          "Narsingdi Sadar",
          "Palash",
          "Raipura",
          "Shibpur"
        ]
      },
      {
        "name": "Rajbari",
        "thanas": [
          "Baliakandi",
          "Goalanda",
          "Kalukhali",
          "Pangsha",
          "Rajbari Sadar"
        ]
      },
      {
        "name": "Shariatpur",
        "thanas": [
          "Bhedarganj",
          "Damudya",
          "Gosairhat",
          "Naria",
          "Shariatpur Sadar",
          "Zajira"
        ]
      },
      {
        "name": "Tangail",
        "thanas": [
          "Basail",
          "Bhuanpur",
          "Delduar",
          "Dhanbari",
          "Ghatail",
          "Gopalpur",
          "Kalihati",
          "Madhupur",
          "Mirzapur",
          "Nagarpur",
          "Sakhipur",
          "Tangail Sadar"
        ]
      }
    ]
  },
  {
    "name": "Khulna",
    "districts": [
      {
        "name": "Bagerhat",
        "thanas": [
          "Bagerhat Sadar",
          "Chitalmari",
          "Fakirhat",
          "Kachua",
          "Mollahat",
          "Mongla",
          "Morelganj",
          "Rampal",
          "Sharankhola"
        ]
      },
      {
        "name": "Chuadanga",
        "thanas": [
          "Alamdanga",
          "Chuadanga Sadar",
          "Damurhuda",
          "Jibannagar"
        ]
      },
      {
        "name": "Jashore",
        "thanas": [
          "Abhaynagar",
          "Bagharpara",
          "Chaugachha",
          "Jashore Sadar",
          "Jhikargachha",
          "Keshabpur",
          "Manirampur",
          "Sharsha"
        ]
      },
      {
        "name": "Jhenaidah",
        "thanas": [
          "Harinakundu",
          "Jhenaidah Sadar",
          "Kaliganj",
          "Kotchandpur",
          "Maheshpur",
          "Shailkupa"
        ]
      },
      {
        "name": "Khulna",
        "thanas": [
          "Batiaghata",
          "Dacope",
          "Dighalia",
          "Dumuria",
          "Koyra",
          "Paikgachha",
          "Phultala",
          "Rupsa",
          "Terokhada"
        ]
      },
      {
        "name": "Kushtia",
        "thanas": [
          "Bheramara",
          "Daulatpur",
          "Khoksa",
          "Kumarkhali",
          "Kushtia Sadar",
          "Mirpur"
        ]
      },
      {
        "name": "Magura",
        "thanas": [
          "Magura Sadar",
          "Mohammadpur",
          "Shalikha",
          "Sreepur"
        ]
      },
      {
        "name": "Meherpur",
        "thanas": [
          "Gangni",
          "Meherpur Sadar",
          "Mujibnagar"
        ]
      },
      {
        "name": "Narail",
        "thanas": [
          "Kalia",
          "Lohagara",
          "Narail Sadar"
        ]
      },
      {
        "name": "Satkhira",
        "thanas": [
          "Ashashuni",
          "Debhata",
          "Kalaroa",
          "Kaliganj",
          "Satkhira Sadar",
          "Shyamnagar",
          "Tala"
        ]
      }
    ]
  },
  {
    "name": "Mymensingh",
    "districts": [
      {
        "name": "Jamalpur",
        "thanas": [
          "Bakshiganj",
          "Dewanganj",
          "Islampur",
          "Jamalpur Sadar",
          "Madarganj",
          "Melandaha",
          "Sarishabari"
        ]
      },
      {
        "name": "Mymensingh",
        "thanas": [
          "Bhaluka",
          "Dhobaura",
          "Fulbaria",
          "Fulpur",
          "Gafargaon",
          "Gouripur",
          "Haluaghat",
          "Ishwarganj",
          "Muktagachha",
          "Mymensingh Sadar",
          "Nandail",
          "Tarakanda",
          "Trishal"
        ]
      },
      {
        "name": "Netrakona",
        "thanas": [
          "Atpara",
          "Barhatta",
          "Durgapur",
          "Kalmakanda",
          "Kendua",
          "Khaliajuri",
          "Madan",
          "Mohanganj",
          "Netrakona Sadar",
          "Purbadhala"
        ]
      },
      {
        "name": "Sherpur",
        "thanas": [
          "Jhenaigati",
          "Nakla",
          "Nalitabari",
          "Sherpur Sadar",
          "Sreebardi"
        ]
      }
    ]
  },
  {
    "name": "Rajshahi",
    "districts": [
      {
        "name": "Bogura",
        "thanas": [
          "Adamdighi",
          "Bogura Sadar",
          "Dhunat",
          "Dupchachia",
          "Gabtali",
          "Kahaloo",
          "Nandigram",
          "Sariakandi",
          "Shajahanpur",
          "Sherpur",
          "Shibganj",
          "Sonatala"
        ]
      },
      {
        "name": "Chapainababganj",
        "thanas": [
          "Bholahat",
          "Chapainawabganj Sadar",
          "Gomastapur",
          "Nachole",
          "Shibganj"
        ]
      },
      {
        "name": "Joypurhat",
        "thanas": [
          "Akkelpur",
          "Joypurhat Sadar",
          "Kalai",
          "Khetlal",
          "Panchbibi"
        ]
      },
      {
        "name": "Naogaon",
        "thanas": [
          "Atrai",
          "Badalgachhi",
          "Dhamoirhat",
          "Mahadebpur",
          "Manda",
          "Naogaon Sadar",
          "Niamatpur",
          "Patnitala",
          "Porsha",
          "Raninagar",
          "Sapahar"
        ]
      },
      {
        "name": "Natore",
        "thanas": [
          "Bagatipara",
          "Baraigram",
          "Gurudaspur",
          "Lalpur",
          "Naldanga",
          "Natore Sadar",
          "Singra"
        ]
      },
      {
        "name": "Pabna",
        "thanas": [
          "Atgharia",
          "Bera",
          "Bhangura",
          "Chatmohar",
          "Faridpur",
          "Ishwardi",
          "Pabna Sadar",
          "Santhia",
          "Sujanagar"
        ]
      },
      {
        "name": "Rajshahi",
        "thanas": [
          "Bagha",
          "Bagmara",
          "Charghat",
          "Durgapur",
          "Godagari",
          "Mohanpur",
          "Paba",
          "Puthia",
          "Tanore"
        ]
      },
      {
        "name": "Sirajganj",
        "thanas": [
          "Belkuchi",
          "Chouhali",
          "Kamarkhanda",
          "Kazipur",
          "Rayganj",
          "Shahjadpur",
          "Sirajganj Sadar",
          "Tarash",
          "Ullapara"
        ]
      }
    ]
  },
  {
    "name": "Rangpur",
    "districts": [
      {
        "name": "Dinajpur",
        "thanas": [
          "Birampur",
          "Birganj",
          "Birol",
          "Bochaganj",
          "Chirirbandar",
          "Dinajpur Sadar",
          "Fulbari",
          "Ghoraghat",
          "Hakimpur",
          "Kaharole",
          "Khansama",
          "Nababganj",
          "Parbatipur"
        ]
      },
      {
        "name": "Gaibandha",
        "thanas": [
          "Fulchhari",
          "Gaibandha Sadar",
          "Gobindaganj",
          "Palashbari",
          "Sadullapur",
          "Saghata",
          "Sundarganj"
        ]
      },
      {
        "name": "Kurigram",
        "thanas": [
          "Bhurungamari",
          "Chilmari",
          "Kurigram Sadar",
          "Nageshwari",
          "Phulbari",
          "Rajarhat",
          "Rajibpur",
          "Roumari",
          "Ulipur"
        ]
      },
      {
        "name": "Lalmonirhat",
        "thanas": [
          "Aditmari",
          "Hatibandha",
          "Kaliganj",
          "Lalmonirhat Sadar",
          "Patgram"
        ]
      },
      {
        "name": "Nilphamari",
        "thanas": [
          "Dimla",
          "Domar",
          "Jaldhaka",
          "Kishoreganj",
          "Nilphamari Sadar",
          "Saidpur"
        ]
      },
      {
        "name": "Panchagarh",
        "thanas": [
          "Atowari",
          "Boda",
          "Debiganj",
          "Panchagarh Sadar",
          "Tentulia"
        ]
      },
      {
        "name": "Rangpur",
        "thanas": [
          "Badarganj",
          "Gangachara",
          "Kaunia",
          "Mithapukur",
          "Pirgachha",
          "Pirganj",
          "Rangpur Sadar",
          "Taraganj"
        ]
      },
      {
        "name": "Thakurgaon",
        "thanas": [
          "Baliadangi",
          "Bhulli",
          "Haripur",
          "Pirganj",
          "Ranishankail",
          "Ruhia",
          "Thakurgaon Sadar"
        ]
      }
    ]
  },
  {
    "name": "Sylhet",
    "districts": [
      {
        "name": "Habiganj",
        "thanas": [
          "Ajmiriganj",
          "Bahubal",
          "Baniachong",
          "Chunarughat",
          "Habiganj Sadar",
          "Lakhai",
          "Madhabpur",
          "Nabiganj",
          "Shayestaganj"
        ]
      },
      {
        "name": "Moulvibazar",
        "thanas": [
          "Baralekha",
          "Juri",
          "Kamalganj",
          "Kulaura",
          "Moulvibazar Sadar",
          "Rajnagar",
          "Sreemangal"
        ]
      },
      {
        "name": "Sunamganj",
        "thanas": [
          "Bishwambharpur",
          "Chhatak",
          "Derai",
          "Dharmapasha",
          "Dowarabazar",
          "Jagannathpur",
          "Jamalganj",
          "Madhyanagar",
          "Shalla",
          "Shantiganj",
          "Sunamganj Sadar",
          "Tahirpur"
        ]
      },
      {
        "name": "Sylhet",
        "thanas": [
          "Balaganj",
          "Beanibazar",
          "Bishwanath",
          "Companiganj",
          "Dakkhin Surma",
          "Fenchuganj",
          "Golapganj",
          "Gowainghat",
          "Jaintapur",
          "Kanaighat",
          "Osmaninagar",
          "Sylhet Sadar",
          "Zakiganj"
        ]
      }
    ]
  }
];

export const BD_DIVISIONS: string[] = BD_LOCATIONS.map((d) => d.name);

export function getDistrictsByDivision(division: string): BDDistrict[] {
  return BD_LOCATIONS.find((d) => d.name === division)?.districts ?? [];
}

export function getThanasByDistrict(division: string, district: string): string[] {
  return (
    getDistrictsByDivision(division).find((d) => d.name === district)?.thanas ?? []
  );
}
