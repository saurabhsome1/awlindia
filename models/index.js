const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const db = {};

db.mongoose = mongoose;

db.user = require("./user");
db.role = require("./role");
db.permission = require("./permission");
db.UserHasRole = require("./userhasrole");
db.author = require("./Author");
db.blog_category = require("./BlogCategory");
db.tag = require("./Tag");
db.blog = require("./Blog");
db.seo = require("./Seo");
db.contact = require("./Contact");
db.media = require("./Media");


// db.apply_now = require("./ApplyNow");
// db.branch = require("./Branch");
// db.calendar = require("./Calendar");
// db.calendar_category = require("./CalendarCategory");
// db.career = require("./Career");
// db.class = require("./Class");
// db.fee_structure = require("./FeeStructure");
// db.schedule_visit = require("./ScheduleVisit");
// db.staff = require("./Staff");

// db.cloneapp_section1 = require("./Cloneapp_section1");
// db.cloneapp_section2 = require("./Cloneapp_section2");
// db.cloneapp_section3 = require("./Cloneapp_section3");
// db.cloneapp_section4 = require("./Cloneapp_section4");
// db.cloneapp_section5 = require("./Cloneapp_section5");
// db.cloneapp_section6 = require("./Cloneapp_section6");
// db.cloneapp_section7 = require("./Cloneapp_section7");
// db.videotestimonial = require("./Videotestimonial");
// db.featurepage = require("./Featurepage");
// db.feature = require("./Feature");
db.casestudy_category = require("./CasestudyCategory");
db.casestudy = require("./Casestudy");

db.department = require("./Department");
db.location = require("./Location");
db.experience = require("./Experience");
db.job = require("./Job");
db.jobapplication = require("./JobApplication");
db.locationpage = require("./LocationPage");
db.newsletter = require("./Newsletter");
db.PressRelease = require("./PressRelease");  
db.PressReleaseContact = require("./PressReleaseContact");
db.aiblog = require("./AiBlog");








// db.employee = require("./employee");




























db.ROLES = ["user", "admin", "moderator"];

module.exports = db;