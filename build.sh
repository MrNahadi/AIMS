#!/bin/bash

# Colors
ORANGE='\033[38;5;208m'
CYAN='\033[36m'
GREEN='\033[32m'
YELLOW='\033[33m'
RED='\033[31m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# Spinner function
spin() {
    local pid=$1
    local delay=0.1
    local spinstr='|/-\'
    while [ "$(ps a | awk '{print $1}' | grep $pid)" ]; do
        local temp=${spinstr#?}
        printf " [%c]  " "$spinstr"
        local spinstr=$temp${spinstr%"$temp"}
        sleep $delay
        printf "\b\b\b\b\b\b"
    done
    printf "    \b\b\b\b"
}

clear

# AIMS ASCII Art in Orange (Non-Bold as requested)
echo -e "${ORANGE}"
echo ' █████╗ ██╗███╗   ███╗███████╗'
echo '██╔══██╗██║████╗ ████║██╔════╝'
echo '███████║██║██╔████╔██║███████╗'
echo '██╔══██║██║██║╚██╔╝██║╚════██║'
echo '██║  ██║██║██║ ╚═╝ ██║███████║'
echo '╚═╝  ╚═╝╚═╝╚═╝     ╚═╝╚══════╝'
echo -e "${NC}"
echo -e "${CYAN}╔══════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║${NC}     ${ORANGE}⚙${NC}  ${BOLD}A.I.M.S - AI-Powered Industrial Maintenance System${NC}  ${ORANGE}⚙${NC}         ${CYAN}║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀${NC}"
echo ""

# Check if Python is available
echo -e "${CYAN}▸${NC} Checking prerequisites..."
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}✗ ERROR:${NC} Python is not installed or not in PATH"
    exit 1
fi
echo -e "  ${GREEN}✓${NC} Python found: $(python3 --version 2>&1)"

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ ERROR:${NC} Node.js is not installed or not in PATH"
    exit 1
fi
echo -e "  ${GREEN}✓${NC} Node.js found: $(node --version 2>&1)"
echo ""

echo -e "${ORANGE}┌─────────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${ORANGE}│${NC} ${BOLD}[1/6]${NC} ${CYAN}Setting up Python virtual environment...${NC}                      ${ORANGE}│${NC}"
echo -e "${ORANGE}└─────────────────────────────────────────────────────────────────────┘${NC}"
if [ ! -d "venv" ]; then
    echo -n "  Creating virtual environment..."
    python3 -m venv venv > venv_log.txt 2>&1 &
    PID=$!
    spin $PID
    wait $PID
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ ERROR:${NC} Failed to create virtual environment"
        cat venv_log.txt
        rm venv_log.txt
        exit 1
    fi
    rm venv_log.txt
    echo -e "${GREEN}✓${NC} Virtual environment created"
else
    echo -e "  ${GREEN}✓${NC} Virtual environment already exists"
fi

echo ""
echo -e "${ORANGE}┌─────────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${ORANGE}│${NC} ${BOLD}[2/6]${NC} ${CYAN}Installing backend dependencies...${NC}                            ${ORANGE}│${NC}"
echo -e "${ORANGE}└─────────────────────────────────────────────────────────────────────┘${NC}"
echo -n "  Activating virtual environment and installing packages..."
source venv/bin/activate
(
    python -m pip install --quiet --upgrade pip && \
    python -m pip install --quiet --requirement backend/requirements.txt
) > pip_log.txt 2>&1 &
PID=$!
spin $PID
wait $PID
if [ $? -ne 0 ]; then
    echo -e "${RED}✗ ERROR:${NC} Failed to install backend dependencies"
    cat pip_log.txt
    rm pip_log.txt
    exit 1
fi
rm pip_log.txt
echo -e "${GREEN}✓${NC} Backend dependencies installed"

echo ""
echo -e "${ORANGE}┌─────────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${ORANGE}│${NC} ${BOLD}[3/6]${NC} ${CYAN}Installing frontend dependencies...${NC}                           ${ORANGE}│${NC}"
echo -e "${ORANGE}└─────────────────────────────────────────────────────────────────────┘${NC}"
cd frontend
if [ ! -d "node_modules" ]; then
    echo -n "  Installing npm packages..."
    npm install > npm_log.txt 2>&1 &
    PID=$!
    spin $PID
    wait $PID
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ ERROR:${NC} Failed to install frontend dependencies"
        cat npm_log.txt
        rm npm_log.txt
        cd ..
        exit 1
    fi
    rm npm_log.txt
else
    echo -e "  ${GREEN}✓${NC} Dependencies already installed"
fi
cd ..

echo ""
echo -e "${ORANGE}┌─────────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${ORANGE}│${NC} ${BOLD}[4/6]${NC} ${CYAN}Running Jupyter notebooks to generate ML artifacts...${NC}         ${ORANGE}│${NC}"
echo -e "${ORANGE}└─────────────────────────────────────────────────────────────────────┘${NC}"
if [ ! -f "backend/artifacts/lgbm_model.pkl" ]; then
    echo -n "  Executing notebook pipeline..."
    cd backend
    python run_notebooks.py > notebook_log.txt 2>&1 &
    PID=$!
    spin $PID
    wait $PID
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ ERROR:${NC} Failed to execute notebooks"
        echo -e "  You can run them manually with: ${CYAN}cd backend && python run_notebooks.py${NC}"
        cat notebook_log.txt
        rm notebook_log.txt
        cd ..
        exit 1
    fi
    rm notebook_log.txt
    cd ..
else
    echo -e "  ${GREEN}✓${NC} ML artifacts already exist (skipping notebook execution)"
    echo -e "  ${YELLOW}ℹ${NC} To regenerate, delete ${CYAN}backend/artifacts/${NC} and restart"
fi

echo ""
echo -e "${ORANGE}┌─────────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${ORANGE}│${NC} ${BOLD}[5/6]${NC} ${CYAN}Starting backend server...${NC}                                    ${ORANGE}│${NC}"
echo -e "${ORANGE}└─────────────────────────────────────────────────────────────────────┘${NC}"
echo -e "  ${YELLOW}⟳${NC} Launching uvicorn server on port 8000..."
source venv/bin/activate
nohup python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 > /dev/null 2>&1 &
BACKEND_PID=$!
disown $BACKEND_PID
echo -e "  ${GREEN}✓${NC} Backend server started (PID: $BACKEND_PID)"

sleep 3

echo ""
echo -e "${ORANGE}┌─────────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${ORANGE}│${NC} ${BOLD}[6/6]${NC} ${CYAN}Starting frontend development server...${NC}                       ${ORANGE}│${NC}"
echo -e "${ORANGE}└─────────────────────────────────────────────────────────────────────┘${NC}"
echo -e "  ${YELLOW}⟳${NC} Launching React dev server on port 3000..."
cd frontend
nohup npm start > /dev/null 2>&1 &
FRONTEND_PID=$!
disown $FRONTEND_PID
cd ..
echo -e "  ${GREEN}✓${NC} Frontend server started (PID: $FRONTEND_PID)"

echo ""
echo -e "${YELLOW}▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀${NC}"
echo ""
echo -e "${GREEN}${BOLD}"
echo '    ███████╗██╗   ██╗ ██████╗ ██████╗███████╗███████╗███████╗██╗'
echo '    ██╔════╝██║   ██║██╔════╝██╔════╝██╔════╝██╔════╝██╔════╝██║'
echo '    ███████╗██║   ██║██║     ██║     █████╗  ███████╗███████╗██║'
echo '    ╚════██║██║   ██║██║     ██║     ██╔══╝  ╚════██║╚════██║╚═╝'
echo '    ███████║╚██████╔╝╚██████╗╚██████╗███████╗███████║███████║██╗'
echo '    ╚══════╝ ╚═════╝  ╚═════╝ ╚═════╝╚══════╝╚══════╝╚══════╝╚═╝'
echo -e "${NC}"
echo -e "${CYAN}╔══════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║${NC}                 ${ORANGE}⚡${NC} ${BOLD}AIMS Project Started Successfully!${NC} ${ORANGE}⚡${NC}             ${CYAN}║${NC}"
echo -e "${CYAN}╠══════════════════════════════════════════════════════════════════════╣${NC}"
echo -e "${CYAN}║${NC}                                                                      ${CYAN}║${NC}"
echo -e "${CYAN}║${NC}   ${ORANGE}🌐 Backend:${NC}  http://localhost:8000                                 ${CYAN}║${NC}"
echo -e "${CYAN}║${NC}   ${ORANGE}🖥  Frontend:${NC} http://localhost:3000                                 ${CYAN}║${NC}"
echo -e "${CYAN}║${NC}   ${ORANGE}📚 API Docs:${NC} http://localhost:8000/docs                            ${CYAN}║${NC}"
echo -e "${CYAN}║${NC}                                                                      ${CYAN}║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}ℹ${NC}  To regenerate ML artifacts:"
echo -e "   ${CYAN}cd backend && python run_notebooks.py${NC}"
echo -e "   or delete ${CYAN}backend/artifacts/${NC} and restart"
echo ""
echo -e "${GREEN}Press Enter to exit (servers will keep running)...${NC}"
read
