@echo off
echo ========================================
echo    PulseAlert - Database Seeder
echo ========================================
echo.

cd backend

echo Seeding database with sample data...
call npm run seed

if errorlevel 1 (
    echo ERROR: Seeding failed. Make sure MongoDB is running.
) else (
    echo.
    echo ========================================
    echo    Database Seeded Successfully!
    echo ========================================
    echo.
    echo Test Accounts:
    echo   Doctor: sarah.chen@hospital.com / doctor123
    echo   User:   john.doe@email.com / user123
)

echo.
pause
