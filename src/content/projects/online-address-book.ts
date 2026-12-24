import type { Project } from "./types";

export const onlineAddressBook: Project = {
  slug: "online-address-book",
  title: "网上通讯录管理系统",
  year: "2026",
  order: 0,
  featured: true,
  status: "课程设计",
  tags: ["Java Web", "团队项目"],
  stack: ["Java", "Spring MVC", "MyBatis", "MySQL", "JSP", "JUnit", "Maven"],
  role: "后端开发 · 学生本人资料模块",
  summary:
    "Java Web 课程的团队项目。我负责学生本人资料模块：用 Spring MVC 实现查询与保存接口，接入访问令牌校验，并完成 JSP 交互与相应测试。",
  cover: "/images/projects/online-address-book.svg",
  coverAlt:
    "网上通讯录管理系统封面示意图：左侧是项目名称与学生本人资料模块，右侧是包含专业、班级、入学年份等字段的“我的通讯录信息”表单。",
  background:
    "网上通讯录管理系统是 Java Web 课程大作业，用于学生注册、登录与通讯录信息管理。我参与其中的学生本人资料模块：学生登录后可以查看并修改自己的专业、班级、入学年份、就业单位、城市、联系方式和邮箱。",
  choices: [
    {
      title: "Spring MVC 分层",
      detail:
        "沿用项目已有的 Controller → Service → Repository 结构，新增 StudentProfileService 与请求／响应 DTO。Controller 负责取出访问令牌并转交 Service，资料读写逻辑由 Service 完成。",
    },
    {
      title: "确认是“本人”的资料",
      detail:
        "接口从 Authorization 请求头读取访问令牌，校验通过后用令牌中的 studentId 查询资料。GET 和 PUT 都只操作当前登录学生的数据，而不是相信客户端传来的学生编号。",
    },
    {
      title: "JSP 交互与测试",
      detail:
        "在 profile.jsp 中实现登录后的资料读取、表单回填、修改和保存；新增 MockMvc 控制器测试与 StudentProfileService 单元测试，验证正常读写、未授权和学生不存在等情况。",
    },
  ],
  challenge:
    "项目里已经有学生登录、令牌校验和查询其他同学通讯录的功能，但缺少“查看并修改本人资料”的完整链路。同时，PUT 接口必须只允许修改当前登录学生的资料，并让未授权请求和不存在的数据得到明确响应。",
  solution:
    "新增 GET/PUT /students/me/contact 两个接口。Controller 先校验访问令牌并取得 studentId；StudentProfileService 负责读取和更新学生资料；未通过令牌校验返回 401，学生不存在返回 404。JSP 页面调用接口完成资料读取、编辑和保存，MockMvc 与 Service 单元测试覆盖正常读写、未授权和数据缺失等场景。",
  reflection:
    "这次协作让我熟悉了 Spring MVC 的分层调用、访问令牌校验和 MockMvc 测试，也意识到接口的身份边界需要用测试明确固定。后续我想继续补强数据库联调，并把异常场景处理得更完整。",
  code: {
    filename: "StudentController.java",
    language: "java",
    code: `@GetMapping("/me/contact")
public ResponseEntity<?> myContact(
        @RequestHeader(value = "Authorization", required = false) String authorization) {
    Optional<AccessTokenClaims> claims =
            tokenService.verifyAccessToken(extractBearerToken(authorization));
    if (!claims.isPresent()) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new MessageResponse(false, "访问 token 无效"));
    }
    Optional<StudentProfileResponse> profile =
            profileService.getProfile(claims.get().getStudentId());
    if (!profile.isPresent()) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new MessageResponse(false, "学生不存在"));
    }
    return ResponseEntity.ok(profile.get());
}`,
  },
  gallery: [],
  links: [
    {
      label: "GitHub 仓库",
      url: "https://github.com/tigerordragon/WangShangTongXunLu",
    },
    {
      label: "我的 PR",
      url: "https://github.com/tigerordragon/WangShangTongXunLu/pull/10",
    },
  ],
};
