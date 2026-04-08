import React from 'react'
import '../css/Style.css'

const Footer = () => {
    return (
        <>
            <footer className="footer hospital-footer">
                <div className="footer-brand">
                    <div className="footer-mark" aria-hidden="true">
                        <span className="footer-plus" />
                    </div>
                    <div>
                        <div className="footer-title">Occupational Health Center</div>
                        <div className="footer-subtitle">Clinical services • Patient care • Compliance</div>
                    </div>
                </div>
                <div className="footer-meta">© 2026 Lloyds Metals OHC</div>
            </footer>
        </>
    )
}

export default Footer
