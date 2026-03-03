const express = require('express');
const { check, body } = require('express-validator');
const db = require('../models');
const multer = require('multer');


//Middlewares
const isAuth = require('../app/Http/Middleware/authMiddleware');
const isAuthApi = require('../app/Http/Middleware/API/authMiddleware');

const isLoggedIn = require('../app/Http/Middleware/isUserLoggedIn');
const role = require('../app/Http/Middleware/validateRoleMiddleware');

//Controllers
const homeController = require('../app/Http/Controllers/HomeController');
const loginController = require('../app/Http/Controllers/Auth/LoginController');
const registerController = require('../app/Http/Controllers/Auth/RegisterController');
const userController = require('../app/Http/Controllers/Admin/Users/UserController');
const roleController = require('../app/Http/Controllers/Admin/Roles/RoleController');
const permissionController = require('../app/Http/Controllers/Admin/Permissions/PermissionController');

const apiController = require('../app/Http/Controllers/ApiController');
const apiUsController = require('../app/Http/Controllers/ApiUsController');



const route = express.Router();


//AUTHOR API
route.get('/api/authors' , apiController.authorView);
route.post('/api/author/store' /*, isAuthApi */, apiController.authorStore);
route.get('/api/author/edit/:author_id' , apiController.authorEdit);
route.post('/api/author/delete' /*, isAuthApi */, apiController.authorDelete);
route.post('/api/author/update/:author_id' /*, isAuthApi */, apiController.authorUpdate);



//BLOG CATEGORY API
route.get('/api/blog-categories' , apiController.blogCategoryView);
route.post('/api/blog-category/store' /*, isAuthApi */, apiController.blogCategoryStore);
route.get('/api/blog-category/edit/:blogcategory_id' , apiController.blogCategoryEdit);
route.post('/api/blog-category/delete' /*, isAuthApi */, apiController.blogCategoryDelete);
route.post('/api/blog-category/update' /*, isAuthApi */, apiController.blogCategoryUpdate);

// PRESS RELEASE 
route.get('/api/press-release' , apiController.pressReleaseView);
route.post('/api/press-release/store' /*, isAuthApi */, apiController.pressReleaseStore);
route.get('/api/press-release/edit/:pressrelease_id' , apiController.pressReleaseEdit);
route.post('/api/press-release/delete' /*, isAuthApi */, apiController.pressReleaseDelete);
route.post('/api/press-release/update' /*, isAuthApi */, apiController.pressReleaseUpdate);
route.get('/api/press-release/view/:slug'/*, isAuthApi */, apiController.pressReleaseDetailApi);

//TAG API
route.get('/api/tags' , apiController.tagView);
route.post('/api/tag/store' /*, isAuthApi */, apiController.tagStore);
route.get('/api/tag/edit/:tag_id' , apiController.tagEdit);
route.post('/api/tag/delete' /*, isAuthApi */, apiController.tagDelete);
route.post('/api/tag/update' /*, isAuthApi */, apiController.tagUpdate);


//SEO API
route.get('/api/seo' , apiController.seoView);
route.get('/api/seo-by-url' , apiController.seoUrlWise);
route.get('/api/seo-by-url/:url' , apiController.seoUrlWise);
route.get('/api/seo-by-url/ai-blog/:url' , apiController.seoUrlForBlogs);
// route.get('/api/seo-by-url/clone-app/:url' , apiController.seoUrlForCloneApp);
route.get('/api/seo-by-url/case-study/:url' , apiController.seoUrlForCaseStudy);
route.get('/api/seo-by-url/career/:url' , apiController.seoUrlForCareer);

// route.get('/api/seo-by-url/features/:url' , apiController.seoUrlForFeaturesPage);



//SCHEDULE A VISIT API
route.get('/api/schedule-visits' , apiController.scheduleVisitView);
route.post('/api/schedule-visit/store' /*, isAuthApi */, apiController.scheduleVisitStore);



//APPLY NOW FORM API
route.get('/api/apply-now' , apiController.applyNowFormView);
route.post('/api/apply-now/store' /*, isAuthApi */, apiController.applyNowFormStore);



//STAFF API
route.get('/api/staff' , apiController.staffView);
route.post('/api/staff/store' /*, isAuthApi */, apiController.staffStore);
route.get('/api/staff/edit/:staff_id' , apiController.staffEdit);
route.post('/api/staff/delete' /*, isAuthApi */, apiController.staffDelete);
route.post('/api/staff/update' /*, isAuthApi */, apiController.staffUpdate);



route.post('/api/seo/store' /*, isAuthApi */, apiController.seoStore);
route.get('/api/seo/edit/:seo_id' , apiController.seoEdit);
route.post('/api/seo/delete' /*, isAuthApi */, apiController.seoDelete);
route.post('/api/seo/update' /*, isAuthApi */, apiController.seoUpdate);


//BLOGS API
route.get('/api/blogs' , apiController.blogsApi);
route.post('/api/blogs/store' /*, isAuthApi */, apiController.blogsStoreApi);
route.get('/api/blog/edit/:blog_id', /*isAuthApi ,*/ apiController.blogsEditApi);
route.post('/api/blog/update/:id'/*, isAuthApi */, apiController.blogsUpdateApi);
route.post('/api/blog/delete'/*, isAuthApi */, apiController.blogsDeleteApi);
route.get('/api/blogs/status/:id/:status'/*, isAuthApi */, apiController.blogsStatusChangeApi);
route.get('/api/blog/view/:slug'/*, isAuthApi */, apiController.blogDetailApi);
 

//AI BLOGS API
route.get('/api/ai-blogs' , apiController.aiBlogsApi);
route.post('/api/ai-blogs/store' /*, isAuthApi */, apiController.aiBlogsStoreApi);
route.get('/api/ai-blog/edit/:aiblog_id', /*isAuthApi ,*/ apiController.aiBlogsEditApi);
route.post('/api/ai-blog/update/:id'/*, isAuthApi */, apiController.aiBlogsUpdateApi);
route.post('/api/ai-blog/delete'/*, isAuthApi */, apiController.aiBlogsDeleteApi);
route.get('/api/ai-blogs/status/:id/:status'/*, isAuthApi */, apiController.aiBlogsStatusChangeApi);
route.get('/api/ai-blog/view/:slug'/*, isAuthApi */, apiController.aiBlogDetailApi);

//FEATURES PAGE ADMIN PANEL
route.post('/api/feature-page/store' /*, isAuthApi */, apiController.featurePageStore);
route.get('/api/feature-pages' , apiController.featurePageView);
route.get('/api/feature-page/edit/:featurepage_id'/*, isAuthApi */, apiController.featurePageEdit);
route.post('/api/feature-page/update'/*, isAuthApi */, apiController.featurePageUpdate);
route.post('/api/feature-page/delete'/*, isAuthApi */, apiController.featurePageDelete);

route.get('/api/get-feature-page-by-slug/:slug'/*, isAuthApi */, apiController.getFeaturePageBySlug);



//FEATURES ADMIN PANEL 
route.post('/api/feature/store' /*, isAuthApi */, apiController.featureStore);
route.get('/api/features' , apiController.featureView);
route.get('/api/feature-sinlge-view/:featurepage_id' , apiController.featureSingleView);
route.get('/api/feature/edit/:featurepage_id'/*, isAuthApi */, apiController.featureEdit);
route.post('/api/feature/update/:featurepage_id'/*, isAuthApi */, apiController.featureUpdate);
// route.post('/api/feature/delete'/*, isAuthApi */, apiController.featureDelete);




//CALENDAR CATEGORY API
route.get('/api/calendar-categories' , apiController.calendarCategoryView);
route.post('/api/calendar-category/store' /*, isAuthApi */, apiController.calendarCategoryStore);
route.get('/api/calendar-category/edit/:calendarcategory_id' , apiController.calendarCategoryEdit);
route.post('/api/calendar-category/delete' /*, isAuthApi */, apiController.calendarCategoryDelete);
route.post('/api/calendar-category/update' /*, isAuthApi */, apiController.calendarCategoryUpdate);



//CALENDAR API
route.get('/api/calendar' , apiController.calendarView);
route.post('/api/calendar/store' /*, isAuthApi */, apiController.calendarStore);
route.get('/api/calendar/edit/:calendar_id' , apiController.calendarEdit);
route.post('/api/calendar/delete' /*, isAuthApi */, apiController.calendarDelete);
route.post('/api/calendar/update' /*, isAuthApi */, apiController.calendarUpdate);



//BRANCH API
route.get('/api/branches' , apiController.branchView);
route.post('/api/branch/store' /*, isAuthApi */, apiController.branchStore);
route.get('/api/branch/edit/:branch_id' , apiController.branchEdit);
route.post('/api/branch/delete' /*, isAuthApi */, apiController.branchDelete);
route.post('/api/branch/update' /*, isAuthApi */, apiController.branchUpdate);



//CLASS API
route.get('/api/classes' , apiController.classView);
route.post('/api/class/store' /*, isAuthApi */, apiController.classStore);
route.get('/api/class/edit/:class_id' , apiController.classEdit);
route.post('/api/class/delete' /*, isAuthApi */, apiController.classDelete);
route.post('/api/class/update' /*, isAuthApi */, apiController.classUpdate);




//CAREER DEPARTMENT API
route.get('/api/departments' , apiController.departmentView);
route.post('/api/department/store' /*, isAuthApi */, apiController.departmentStore);
route.get('/api/department/edit/:department_id' , apiController.departmentEdit);
route.post('/api/department/delete' /*, isAuthApi */, apiController.departmentDelete);
route.post('/api/department/update' /*, isAuthApi */, apiController.departmentUpdate);



//CAREER LOCATION API
route.get('/api/locations' , apiController.locationView);
route.post('/api/location/store' /*, isAuthApi */, apiController.locationStore);
route.get('/api/location/edit/:location_id' , apiController.locationEdit);
route.post('/api/location/delete' /*, isAuthApi */, apiController.locationDelete);
route.post('/api/location/update' /*, isAuthApi */, apiController.locationUpdate);



//CAREER EXPERIENCE API
route.get('/api/experiences' , apiController.experienceView);
route.post('/api/experience/store' /*, isAuthApi */, apiController.experienceStore);
route.get('/api/experience/edit/:experience_id' , apiController.experienceEdit);
route.post('/api/experience/delete' /*, isAuthApi */, apiController.experienceDelete);
route.post('/api/experience/update' /*, isAuthApi */, apiController.experienceUpdate);



//CAREER JOB POSTING API
route.get('/api/jobs' , apiController.jobView);
route.post('/api/job/store' /*, isAuthApi */, apiController.jobStore);
route.get('/api/job/edit/:job_id' , apiController.jobEdit);
route.post('/api/job/delete' /*, isAuthApi */, apiController.jobDelete);
route.post('/api/job/update' /*, isAuthApi */, apiController.jobUpdate);
route.get('/api/job/view/:slug' , apiController.jobSlugWise);




//JOB APPLICATION FORM
route.get('/api/job/applications' , apiController.jobApplicationView);
route.post('/api/job/apply' /*, isAuthApi */, apiController.jobApplicationApply);



//Dynamic Location Page
route.get('/api/location-pages' , apiController.locationPages);
route.get('/api/location-page/:slug' , apiController.locationPageView);
route.post('/api/location-page/store' /*, isAuthApi */, apiController.locationPageStore);
route.get('/api/location-page/edit/:locationpage_id', /*isAuthApi ,*/ apiController.locationPageEdit);
route.post('/api/location-page/update/:id'/*, isAuthApi */, apiController.locationPageUpdate);
route.post('/api/location-page/delete' /*, isAuthApi */, apiController.locationPageDelete);



//CAREER API
route.get('/api/careers' , apiController.careerView);
route.post('/api/career/store' /*, isAuthApi */, apiController.careerStore);

//NEWSLETTER
route.get('/api/newsletters' , apiController.newsletterView);
route.post('/api/newsletter/store' /*, isAuthApi */, apiController.newsletterStore);


//FEE STRUCTURE API
route.get('/api/fee-structure' , apiController.feeStructureView);
route.post('/api/fee-structure/store' /*, isAuthApi */, apiController.feeStructureStore);
route.get('/api/fee-structure/edit/:feestructure_id' , apiController.feeStructureEdit);
route.post('/api/fee-structure/delete' /*, isAuthApi */, apiController.feeStructureDelete);
route.post('/api/fee-structure/update' /*, isAuthApi */, apiController.feeStructureUpdate);



//CONTACT US TOGOPOOL
route.post('/api/contact/store' /*, isAuthApi */, apiController.contactStore);
route.get('/api/contact/view'/*, isAuthApi */, apiController.contactViewAll);

route.post('/api/value-added-service/contact/store' /*, isAuthApi */, apiController.valueAddedServiceContactStore);
route.get('/api/value-added-service/contact/view'/*, isAuthApi */, apiController.valueAddedServiceContactViewAll);

//CASESTUDY CATEGORY API
route.get('/api/casestudy-categories' , apiController.casestudyCategoryView);
route.post('/api/casestudy-category/store' /*, isAuthApi */, apiController.casestudyCategoryStore);
route.get('/api/casestudy-category/edit/:casestudycategory_id' , apiController.casestudyCategoryEdit);
route.post('/api/casestudy-category/delete' /*, isAuthApi */, apiController.casestudyCategoryDelete);
route.post('/api/casestudy-category/update/:casestudycategory_id' /*, isAuthApi */, apiController.casestudyCategoryUpdate);



//casestudyS API
route.get('/api/casestudys' , apiController.casestudysApi);
route.post('/api/casestudys/store' /*, isAuthApi */, apiController.casestudysStoreApi);
route.get('/api/casestudy/edit/:casestudy_id', /*isAuthApi ,*/ apiController.casestudysEditApi);
route.post('/api/casestudy/update/:id'/*, isAuthApi */, apiController.casestudysUpdateApi);
route.post('/api/casestudy/delete'/*, isAuthApi */, apiController.casestudysDeleteApi);
route.get('/api/casestudys/status/:id/:status'/*, isAuthApi */, apiController.casestudysStatusChangeApi);
route.get('/api/casestudy/view/:slug'/*, isAuthApi */, apiController.casestudyDetailApi);


//MEDIA API
route.get('/api/medias' , apiController.mediasApi);
route.post('/api/media/store' /*, isAuthApi */, apiController.mediaStoreApi);
route.get('/api/media/edit/:media_id', /*isAuthApi ,*/ apiController.mediaEditApi);
route.post('/api/media/update/:id'/*, isAuthApi */, apiController.mediaUpdateApi);
route.post('/api/media/delete'/*, isAuthApi */, apiController.mediaDeleteApi);
// route.get('/api/casestudys/status/:id/:status'/*, isAuthApi */, apiController.casestudysStatusChangeApi);
// route.get('/api/casestudy/view/:slug'/*, isAuthApi */, apiController.casestudyDetailApi);


//

//CLONE APP API
route.post('/api/cloneapp/store', apiController.cloneAppStoreApi);
route.get('/api/cloneapp/view', apiController.cloneAppViewApi);
route.get('/api/cloneapp/view/section1', apiController.cloneAppViewSection1);
route.get('/api/cloneapp/view/section2', apiController.cloneAppViewSection2);
route.get('/api/cloneapp/view/section3', apiController.cloneAppViewSection3);
route.get('/api/cloneapp/view/section4', apiController.cloneAppViewSection4);
route.get('/api/cloneapp/view/section5', apiController.cloneAppViewSection5);
route.get('/api/cloneapp/view/section6', apiController.cloneAppViewSection6);
route.get('/api/cloneapp/view/section7', apiController.cloneAppViewSection7);
route.post('/api/cloneapp/update', apiController.cloneAppUpdateApi);

route.post('/api/cloneapp/update/section3', apiController.replaceSection3ImagesApi);
route.post('/api/cloneapp/update/section7', apiController.replaceSection7Api);

route.post('/api/cloneapp/delete', apiController.deleteByUrl);



//VIDEO TESTIMONIAL
route.post('/api/video-testimonial/store' /*, isAuthApi */, apiController.videoTestimonialStore);
route.post('/api/video-testimonial/update' /*, isAuthApi */, apiController.videoTestimonialUpdate);
route.get('/api/video-testimonials/:id' , apiController.videoTestimonialView);
route.get('/api/video-testimonials' , apiController.videoTestimonialsViewAll);
route.post('/api/video-testimonial/delete' /*, isAuthApi */, apiController.videoTestimonialDelete);


//CONTACT MANAGEMENT (ADMIN PANEL)
route.get('/api/leads-count' /*, isAuthApi */, apiController.leadsCount);
route.get('/api/leads-count-filter/:month' /*, isAuthApi */, apiController.leadsCountFilter);  //month is like. '2024-06'




//////////////////////////////////////////////////////////////////////////////////
                                    //US EN
//////////////////////////////////////////////////////////////////////////////////

//SEO API US-EN
route.get('/api/us-en/seo-by-url' , apiUsController.seoUsEnUrlWise);
route.get('/api/us-en/seo-by-url/:url' , apiUsController.seoUsEnUrlWise);
route.get('/api/us-en/seo-by-url/blog/:url' , apiUsController.seoUsEnUrlForBlogs);
route.get('/api/us-en/seo-by-url/case-study/:url' , apiUsController.seoUsEnUrlForCaseStudy);
route.get('/api/us-en/seo-by-url/career/:url' , apiUsController.seoUsEnUrlForCareer);





// Endpoint for PDF preview
route.get('/pdf-preview' ,homeController.pdfPreview);
// Endpoint for downloading the PDF
route.post('/download-pdf' ,homeController.downloadPdf);




route.post('/api/login', 
 body('email')
.not()
.isEmpty()
.withMessage('Email is required!')
.bail()
.isEmail()
.withMessage('Enter Valid Email!')
.bail(),
 body('password')
.not()
.isEmpty()
.withMessage('Password is required!')
.bail() , loginController.loginApi);




//Home Page routes
route.get('/',homeController.welcome);


module.exports = route;