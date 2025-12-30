function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div>
            <div className="footer-brand">
              <div className="logo-icon">BC</div>
              <span className="logo-text" style={{ color: 'white' }}>BeyondChats</span>
            </div>
            <p className="footer-description">
              AI-powered article enhancement and curation platform.
              Transforming content with intelligent insights.
            </p>
          </div>

          <div className="footer-links">
            <h4 className="footer-title">Quick Links</h4>
            <a href="https://beyondchats.com" target="_blank" rel="noopener noreferrer">
              BeyondChats Website
            </a>
            <a href="https://beyondchats.com/blogs/" target="_blank" rel="noopener noreferrer">
              Original Blogs
            </a>
          </div>

          <div>
            <h4 className="footer-title">Built With</h4>
            <div className="tech-stack">
              {['React', 'Node.js', 'MongoDB', 'Express'].map(tech => (
                <span key={tech} className="tech-tag">{tech}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} BeyondChats Article Hub. Assignment Project.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
